// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "forge-std/Test.sol";
import "../src/ARBCopilot.sol";
import "../src/mocks/MockERC20.sol";
import "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";

contract ARBCopilotTest is Test {
    ARBCopilot public arbCopilot;
    MockERC20 public usdc;
    
    address public owner = address(0x1);
    address public treasury = address(0x2);
    address public partyA = address(0x3);
    address public partyB = address(0x4);
    address public arbitrator1 = address(0x5);
    address public arbitrator2 = address(0x6);
    address public arbitrator3 = address(0x7);
    
    uint256 public constant INITIAL_BALANCE = 100000e6; // 100k USDC
    uint256 public constant BOND_AMOUNT = 1000e6; // 1k USDC
    uint256 public constant ARBITRATOR_STAKE = 1000e6; // 1k USDC

    function setUp() public {
        // Deploy USDC mock
        usdc = new MockERC20("USD Coin", "USDC", 6, INITIAL_BALANCE * 10);
        
        // Deploy implementation
        ARBCopilot implementation = new ARBCopilot();
        
        // Deploy proxy
        bytes memory initData = abi.encodeWithSelector(
            ARBCopilot.initialize.selector,
            treasury
        );
        
        ERC1967Proxy proxy = new ERC1967Proxy(address(implementation), initData);
        arbCopilot = ARBCopilot(address(proxy));
        
        // Setup balances
        usdc.transfer(partyA, INITIAL_BALANCE);
        usdc.transfer(partyB, INITIAL_BALANCE);
        usdc.transfer(arbitrator1, INITIAL_BALANCE);
        usdc.transfer(arbitrator2, INITIAL_BALANCE);
        usdc.transfer(arbitrator3, INITIAL_BALANCE);
        
        // Setup approvals
        vm.prank(partyA);
        usdc.approve(address(arbCopilot), type(uint256).max);
        
        vm.prank(partyB);
        usdc.approve(address(arbCopilot), type(uint256).max);
        
        vm.prank(arbitrator1);
        usdc.approve(address(arbCopilot), type(uint256).max);
        
        vm.prank(arbitrator2);
        usdc.approve(address(arbCopilot), type(uint256).max);
        
        vm.prank(arbitrator3);
        usdc.approve(address(arbCopilot), type(uint256).max);
    }

    function testCreateDispute() public {
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        (
            uint256 id,
            address _partyA,
            address _partyB,
            ,
            uint256 bondAmount,
            string memory evidenceCID_A,
            string memory evidenceCID_B,
            ARBCopilot.DisputeStatus status,
            ,,,
            ARBCopilot.VerdictChoice verdict,
        ) = arbCopilot.disputes(disputeId);
        
        assertEq(id, 1);
        assertEq(_partyA, partyA);
        assertEq(_partyB, partyB);
        assertEq(bondAmount, BOND_AMOUNT);
        assertEq(evidenceCID_A, "QmTestEvidenceA");
        assertEq(evidenceCID_B, "");
        assertTrue(status == ARBCopilot.DisputeStatus.Open);
        
        // Check balance
        assertEq(usdc.balanceOf(partyA), INITIAL_BALANCE - BOND_AMOUNT);
        assertEq(usdc.balanceOf(address(arbCopilot)), BOND_AMOUNT);
    }

    function testRespondToDispute() public {
        // Create dispute first
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        // Respond to dispute
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        (
            ,,,,,
            string memory evidenceCID_A,
            string memory evidenceCID_B,
            ARBCopilot.DisputeStatus status,
            uint256 deadline,,,
            ARBCopilot.VerdictChoice verdict,
        ) = arbCopilot.disputes(disputeId);
        
        assertEq(evidenceCID_B, "QmTestEvidenceB");
        assertTrue(status == ARBCopilot.DisputeStatus.Responded);
        assertGt(deadline, block.timestamp);
        
        // Check balances
        assertEq(usdc.balanceOf(partyB), INITIAL_BALANCE - BOND_AMOUNT);
        assertEq(usdc.balanceOf(address(arbCopilot)), BOND_AMOUNT * 2);
    }

    function testRegisterArbitrator() public {
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        (
            address agent,
            uint256 stake,
            uint256 totalCases,
            uint256 correctVerdicts,
            bool registered
        ) = arbCopilot.arbitrators(arbitrator1);
        
        assertEq(agent, arbitrator1);
        assertEq(stake, ARBITRATOR_STAKE);
        assertEq(totalCases, 0);
        assertEq(correctVerdicts, 0);
        assertTrue(registered);
        
        assertEq(arbCopilot.getArbitratorCount(), 1);
        assertEq(usdc.balanceOf(arbitrator1), INITIAL_BALANCE - ARBITRATOR_STAKE);
    }

    function testArbitratorVoting() public {
        // Register arbitrators
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator2);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator3);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        // Create and respond to dispute
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        // Submit verdicts (2 for PartyA, 1 for PartyB)
        vm.prank(arbitrator1);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA1");
        
        vm.prank(arbitrator2);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA2");
        
        vm.prank(arbitrator3);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyB, "QmReasoningB1");
        
        // Check dispute is resolved
        (
            ,,,,,,,
            ARBCopilot.DisputeStatus status,
            ,
            uint256 resolvedAt,
            ,
            ARBCopilot.VerdictChoice verdict,
        ) = arbCopilot.disputes(disputeId);
        
        assertTrue(status == ARBCopilot.DisputeStatus.Resolved);
        assertTrue(verdict == ARBCopilot.VerdictChoice.PartyA);
        assertGt(resolvedAt, 0);
        
        // Check votes
        ARBCopilot.AgentVote[] memory votes = arbCopilot.getDisputeVotes(disputeId);
        assertEq(votes.length, 3);
        assertEq(votes[0].agent, arbitrator1);
        assertTrue(votes[0].choice == ARBCopilot.VerdictChoice.PartyA);
    }

    function testFundsDistribution() public {
        // Register arbitrators
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator2);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator3);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        // Create and respond to dispute
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        uint256 partyABalanceBefore = usdc.balanceOf(partyA);
        uint256 treasuryBalanceBefore = usdc.balanceOf(treasury);
        
        // Submit verdicts for PartyA
        vm.prank(arbitrator1);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA1");
        
        vm.prank(arbitrator2);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA2");
        
        vm.prank(arbitrator3);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA3");
        
        // Check funds distribution
        uint256 totalAmount = BOND_AMOUNT * 2;
        uint256 platformFee = (totalAmount * 250) / 10000; // 2.5%
        uint256 expectedWinnerAmount = totalAmount - platformFee;
        
        assertEq(usdc.balanceOf(partyA), partyABalanceBefore + expectedWinnerAmount);
        assertEq(usdc.balanceOf(treasury), treasuryBalanceBefore + platformFee);
        assertEq(usdc.balanceOf(address(arbCopilot)), ARBITRATOR_STAKE * 3); // Only arbitrator stakes remain
    }

    function testSplitVerdict() public {
        // Register arbitrators
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator2);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator3);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        // Create and respond to dispute
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        uint256 partyABalanceBefore = usdc.balanceOf(partyA);
        uint256 partyBBalanceBefore = usdc.balanceOf(partyB);
        uint256 treasuryBalanceBefore = usdc.balanceOf(treasury);
        
        // Submit split verdicts
        vm.prank(arbitrator1);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.Split, "QmReasoningSplit1");
        
        vm.prank(arbitrator2);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.Split, "QmReasoningSplit2");
        
        vm.prank(arbitrator3);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.Split, "QmReasoningSplit3");
        
        // Check split distribution
        uint256 totalAmount = BOND_AMOUNT * 2;
        uint256 platformFee = (totalAmount * 250) / 10000; // 2.5%
        uint256 netAmount = totalAmount - platformFee;
        uint256 halfAmount = netAmount / 2;
        
        assertEq(usdc.balanceOf(partyA), partyABalanceBefore + halfAmount);
        assertEq(usdc.balanceOf(partyB), partyBBalanceBefore + halfAmount);
        assertEq(usdc.balanceOf(treasury), treasuryBalanceBefore + platformFee);
    }

    function testAppealDispute() public {
        // Setup and resolve dispute first
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator2);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(arbitrator3);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        // Resolve in favor of PartyA
        vm.prank(arbitrator1);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA1");
        
        vm.prank(arbitrator2);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA2");
        
        vm.prank(arbitrator3);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA3");
        
        // PartyB appeals
        uint256 partyBBalanceBefore = usdc.balanceOf(partyB);
        
        vm.prank(partyB);
        arbCopilot.appealDispute(disputeId);
        
        (
            ,,,,,,,
            ARBCopilot.DisputeStatus status,
            ,,,
            ARBCopilot.VerdictChoice verdict,
        ) = arbCopilot.disputes(disputeId);
        
        assertTrue(status == ARBCopilot.DisputeStatus.Appealed);
        assertEq(usdc.balanceOf(partyB), partyBBalanceBefore - BOND_AMOUNT);
    }

    function testExpireDispute() public {
        // Register arbitrator but don't vote
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        // Create and respond to dispute
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        // Fast forward past deadline
        vm.warp(block.timestamp + 4 days);
        
        uint256 partyABalanceBefore = usdc.balanceOf(partyA);
        uint256 partyBBalanceBefore = usdc.balanceOf(partyB);
        
        // Expire the dispute
        arbCopilot.expireDispute(disputeId);
        
        (
            ,,,,,,,
            ARBCopilot.DisputeStatus status,
            ,,,
            ARBCopilot.VerdictChoice verdict,
        ) = arbCopilot.disputes(disputeId);
        
        assertTrue(status == ARBCopilot.DisputeStatus.Expired);
        
        // Both parties should get their bonds back
        assertEq(usdc.balanceOf(partyA), partyABalanceBefore + BOND_AMOUNT);
        assertEq(usdc.balanceOf(partyB), partyBBalanceBefore + BOND_AMOUNT);
    }

    function testCannotVoteTwice() public {
        vm.prank(arbitrator1);
        arbCopilot.registerArbitrator(usdc, ARBITRATOR_STAKE);
        
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        vm.prank(arbitrator1);
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA1");
        
        // Try to vote again - should fail
        vm.prank(arbitrator1);
        vm.expectRevert("Already voted");
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyB, "QmReasoningB1");
    }

    function testUnregisteredArbitratorCannotVote() public {
        vm.prank(partyA);
        uint256 disputeId = arbCopilot.createDispute(
            partyB,
            usdc,
            BOND_AMOUNT,
            "QmTestEvidenceA"
        );
        
        vm.prank(partyB);
        arbCopilot.respondToDispute(disputeId, "QmTestEvidenceB");
        
        vm.prank(arbitrator1);
        vm.expectRevert("Not a registered arbitrator");
        arbCopilot.submitVerdict(disputeId, ARBCopilot.VerdictChoice.PartyA, "QmReasoningA1");
    }
}