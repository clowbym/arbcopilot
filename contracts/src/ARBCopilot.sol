// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

contract ARBCopilot is Initializable, UUPSUpgradeable, OwnableUpgradeable, ReentrancyGuardUpgradeable {
    using SafeERC20 for IERC20;

    /// @notice Dispute statuses
    enum DisputeStatus {
        Open,
        Responded,
        UnderReview,
        Resolved,
        Appealed,
        FinalResolved,
        Expired
    }

    /// @notice Verdict choices for arbitrators
    enum VerdictChoice {
        PartyA,
        PartyB,
        Split
    }

    /// @notice Dispute struct
    struct Dispute {
        uint256 id;
        address partyA;
        address partyB;
        IERC20 paymentToken;
        uint256 bondAmount;
        string evidenceCID_A;
        string evidenceCID_B;
        DisputeStatus status;
        uint256 deadline;
        uint256 createdAt;
        uint256 resolvedAt;
        VerdictChoice verdict;
        uint256 appealDeadline;
    }

    /// @notice Agent vote struct
    struct AgentVote {
        address agent;
        VerdictChoice choice;
        string reasoningCID;
        uint256 timestamp;
    }

    /// @notice Arbitrator agent struct
    struct ArbitratorAgent {
        address agent;
        uint256 stake;
        uint256 totalCases;
        uint256 correctVerdicts;
        bool registered;
    }

    /// @notice Platform configuration
    uint256 public constant PLATFORM_FEE_BASIS_POINTS = 250; // 2.5%
    uint256 public constant CONSENSUS_THRESHOLD_BASIS_POINTS = 6667; // 66.67%
    uint256 public constant REVIEW_PERIOD = 3 days;
    uint256 public constant APPEAL_PERIOD = 7 days;
    uint256 public constant MIN_ARBITRATOR_STAKE = 1000e6; // 1000 USDC

    /// @notice State variables
    uint256 private _nextDisputeId;
    mapping(uint256 => Dispute) public disputes;
    mapping(uint256 => AgentVote[]) public disputeVotes;
    mapping(address => ArbitratorAgent) public arbitrators;
    address[] public activeArbitrators;
    address public platformTreasury;

    /// @notice Events
    event DisputeCreated(
        uint256 indexed disputeId,
        address indexed partyA,
        address indexed partyB,
        address paymentToken,
        uint256 bondAmount,
        string evidenceCID_A
    );

    event DisputeResponded(
        uint256 indexed disputeId,
        address indexed partyB,
        string evidenceCID_B
    );

    event VerdictSubmitted(
        uint256 indexed disputeId,
        address indexed agent,
        VerdictChoice choice,
        string reasoningCID
    );

    event DisputeResolved(
        uint256 indexed disputeId,
        VerdictChoice verdict,
        address winner,
        uint256 winnerAmount,
        uint256 platformFee
    );

    event DisputeAppealed(
        uint256 indexed disputeId,
        address indexed appellant,
        uint256 appealBond
    );

    event ArbitratorRegistered(
        address indexed agent,
        uint256 stake
    );

    event ArbitratorUnregistered(
        address indexed agent,
        uint256 stakeReturned
    );

    event DisputeExpired(
        uint256 indexed disputeId
    );

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(address _platformTreasury) public initializer {
        __Ownable_init(msg.sender);
        __UUPSUpgradeable_init();
        __ReentrancyGuard_init();
        
        platformTreasury = _platformTreasury;
        _nextDisputeId = 1;
    }

    /// @notice Create a new dispute
    function createDispute(
        address _partyB,
        IERC20 _paymentToken,
        uint256 _bondAmount,
        string calldata _evidenceCID
    ) external nonReentrant returns (uint256) {
        require(_partyB != msg.sender, "Cannot dispute with yourself");
        require(_bondAmount > 0, "Bond amount must be positive");
        require(bytes(_evidenceCID).length > 0, "Evidence CID required");

        uint256 disputeId = _nextDisputeId++;
        
        // Transfer bond from party A
        _paymentToken.safeTransferFrom(msg.sender, address(this), _bondAmount);

        disputes[disputeId] = Dispute({
            id: disputeId,
            partyA: msg.sender,
            partyB: _partyB,
            paymentToken: _paymentToken,
            bondAmount: _bondAmount,
            evidenceCID_A: _evidenceCID,
            evidenceCID_B: "",
            status: DisputeStatus.Open,
            deadline: 0,
            createdAt: block.timestamp,
            resolvedAt: 0,
            verdict: VerdictChoice.PartyA, // Default, will be overwritten
            appealDeadline: 0
        });

        emit DisputeCreated(disputeId, msg.sender, _partyB, address(_paymentToken), _bondAmount, _evidenceCID);
        return disputeId;
    }

    /// @notice Respond to a dispute (Party B)
    function respondToDispute(
        uint256 _disputeId,
        string calldata _evidenceCID
    ) external nonReentrant {
        Dispute storage dispute = disputes[_disputeId];
        require(dispute.status == DisputeStatus.Open, "Dispute not open");
        require(msg.sender == dispute.partyB, "Only party B can respond");
        require(bytes(_evidenceCID).length > 0, "Evidence CID required");

        // Transfer bond from party B
        dispute.paymentToken.safeTransferFrom(msg.sender, address(this), dispute.bondAmount);

        dispute.evidenceCID_B = _evidenceCID;
        dispute.status = DisputeStatus.Responded;
        dispute.deadline = block.timestamp + REVIEW_PERIOD;

        emit DisputeResponded(_disputeId, msg.sender, _evidenceCID);
    }

    /// @notice Submit verdict as registered arbitrator
    function submitVerdict(
        uint256 _disputeId,
        VerdictChoice _choice,
        string calldata _reasoningCID
    ) external nonReentrant {
        require(arbitrators[msg.sender].registered, "Not a registered arbitrator");
        Dispute storage dispute = disputes[_disputeId];
        require(dispute.status == DisputeStatus.Responded, "Dispute not ready for review");
        require(block.timestamp <= dispute.deadline, "Review period expired");
        require(bytes(_reasoningCID).length > 0, "Reasoning CID required");

        // Check if agent already voted
        AgentVote[] storage votes = disputeVotes[_disputeId];
        for (uint i = 0; i < votes.length; i++) {
            require(votes[i].agent != msg.sender, "Already voted");
        }

        votes.push(AgentVote({
            agent: msg.sender,
            choice: _choice,
            reasoningCID: _reasoningCID,
            timestamp: block.timestamp
        }));

        emit VerdictSubmitted(_disputeId, msg.sender, _choice, _reasoningCID);

        // Check if consensus reached
        _checkConsensus(_disputeId);
    }

    /// @notice Check if consensus is reached and resolve dispute
    function _checkConsensus(uint256 _disputeId) internal {
        Dispute storage dispute = disputes[_disputeId];
        AgentVote[] storage votes = disputeVotes[_disputeId];
        
        uint256 minVotes = (activeArbitrators.length * CONSENSUS_THRESHOLD_BASIS_POINTS) / 10000;
        if (votes.length < minVotes) return;

        uint256 partyAVotes = 0;
        uint256 partyBVotes = 0;
        uint256 splitVotes = 0;

        for (uint i = 0; i < votes.length; i++) {
            if (votes[i].choice == VerdictChoice.PartyA) partyAVotes++;
            else if (votes[i].choice == VerdictChoice.PartyB) partyBVotes++;
            else splitVotes++;
        }

        VerdictChoice finalVerdict;
        if (partyAVotes > partyBVotes && partyAVotes > splitVotes) {
            finalVerdict = VerdictChoice.PartyA;
        } else if (partyBVotes > partyAVotes && partyBVotes > splitVotes) {
            finalVerdict = VerdictChoice.PartyB;
        } else {
            finalVerdict = VerdictChoice.Split;
        }

        dispute.verdict = finalVerdict;
        dispute.status = DisputeStatus.Resolved;
        dispute.resolvedAt = block.timestamp;
        dispute.appealDeadline = block.timestamp + APPEAL_PERIOD;

        _distributeFunds(_disputeId, finalVerdict);
    }

    /// @notice Distribute funds based on verdict
    function _distributeFunds(uint256 _disputeId, VerdictChoice _verdict) internal {
        Dispute storage dispute = disputes[_disputeId];
        uint256 totalAmount = dispute.bondAmount * 2;
        uint256 platformFee = (totalAmount * PLATFORM_FEE_BASIS_POINTS) / 10000;
        uint256 netAmount = totalAmount - platformFee;

        address winner;
        uint256 winnerAmount;

        if (_verdict == VerdictChoice.PartyA) {
            winner = dispute.partyA;
            winnerAmount = netAmount;
        } else if (_verdict == VerdictChoice.PartyB) {
            winner = dispute.partyB;
            winnerAmount = netAmount;
        } else {
            // Split verdict
            uint256 halfAmount = netAmount / 2;
            dispute.paymentToken.safeTransfer(dispute.partyA, halfAmount);
            dispute.paymentToken.safeTransfer(dispute.partyB, halfAmount);
            winner = address(0);
            winnerAmount = 0;
        }

        if (winner != address(0)) {
            dispute.paymentToken.safeTransfer(winner, winnerAmount);
        }

        // Transfer platform fee
        dispute.paymentToken.safeTransfer(platformTreasury, platformFee);

        emit DisputeResolved(_disputeId, _verdict, winner, winnerAmount, platformFee);
    }

    /// @notice Appeal a resolved dispute
    function appealDispute(uint256 _disputeId) external payable nonReentrant {
        Dispute storage dispute = disputes[_disputeId];
        require(dispute.status == DisputeStatus.Resolved, "Dispute not resolved");
        require(block.timestamp <= dispute.appealDeadline, "Appeal period expired");
        require(msg.sender == dispute.partyA || msg.sender == dispute.partyB, "Only parties can appeal");

        uint256 appealBond = dispute.bondAmount; // Same as original bond
        dispute.paymentToken.safeTransferFrom(msg.sender, address(this), appealBond);

        dispute.status = DisputeStatus.Appealed;
        
        emit DisputeAppealed(_disputeId, msg.sender, appealBond);
    }

    /// @notice Register as arbitrator agent
    function registerArbitrator(IERC20 _stakeToken, uint256 _stakeAmount) external nonReentrant {
        require(!arbitrators[msg.sender].registered, "Already registered");
        require(_stakeAmount >= MIN_ARBITRATOR_STAKE, "Insufficient stake");

        _stakeToken.safeTransferFrom(msg.sender, address(this), _stakeAmount);

        arbitrators[msg.sender] = ArbitratorAgent({
            agent: msg.sender,
            stake: _stakeAmount,
            totalCases: 0,
            correctVerdicts: 0,
            registered: true
        });

        activeArbitrators.push(msg.sender);

        emit ArbitratorRegistered(msg.sender, _stakeAmount);
    }

    /// @notice Unregister as arbitrator agent
    function unregisterArbitrator() external nonReentrant {
        require(arbitrators[msg.sender].registered, "Not registered");
        
        ArbitratorAgent storage arbitrator = arbitrators[msg.sender];
        uint256 stakeToReturn = arbitrator.stake;
        
        arbitrator.registered = false;
        arbitrator.stake = 0;

        // Remove from active arbitrators array
        for (uint i = 0; i < activeArbitrators.length; i++) {
            if (activeArbitrators[i] == msg.sender) {
                activeArbitrators[i] = activeArbitrators[activeArbitrators.length - 1];
                activeArbitrators.pop();
                break;
            }
        }

        // Return stake (assuming USDC for simplicity)
        IERC20(0xA0b86a33E6417385De481e91cC6Dcc6af3C4fbb6).safeTransfer(msg.sender, stakeToReturn);

        emit ArbitratorUnregistered(msg.sender, stakeToReturn);
    }

    /// @notice Force expire dispute if deadline passed without resolution
    function expireDispute(uint256 _disputeId) external {
        Dispute storage dispute = disputes[_disputeId];
        require(dispute.status == DisputeStatus.Responded, "Dispute not under review");
        require(block.timestamp > dispute.deadline, "Deadline not passed");

        dispute.status = DisputeStatus.Expired;
        
        // Return bonds to both parties
        uint256 bondAmount = dispute.bondAmount;
        dispute.paymentToken.safeTransfer(dispute.partyA, bondAmount);
        dispute.paymentToken.safeTransfer(dispute.partyB, bondAmount);

        emit DisputeExpired(_disputeId);
    }

    /// @notice Get dispute votes
    function getDisputeVotes(uint256 _disputeId) external view returns (AgentVote[] memory) {
        return disputeVotes[_disputeId];
    }

    /// @notice Get active arbitrators
    function getActiveArbitrators() external view returns (address[] memory) {
        return activeArbitrators;
    }

    /// @notice Get arbitrator count
    function getArbitratorCount() external view returns (uint256) {
        return activeArbitrators.length;
    }

    /// @notice Update platform treasury (owner only)
    function updatePlatformTreasury(address _newTreasury) external onlyOwner {
        platformTreasury = _newTreasury;
    }

    /// @notice Emergency pause functionality would go here
    /// @notice Additional admin functions for handling appeals, etc.

    /// @dev Authorize upgrade (UUPS requirement)
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner {}
}