Feature: Plan approval
  A plan is approved by a human at a specific revision. The page shows revisions side by side so the
  approver sees exactly what they are approving. Approval is the one step an agent cannot take.

  Background:
    Given a tektite server is running for a repository
    And a plan with several revisions

  Rule: Revisions can be compared

    Scenario: Listing revisions
      When the user opens the plan's revisions
      Then each revision is listed with its number, author and time

    Scenario: Comparing two revisions
      When the user picks two revisions
      Then the differences between them are shown line by line

    Scenario: Comparing with the approved revision
      Given a plan approved at revision 2 and now at revision 4
      Then the page offers the diff from revision 2 to revision 4 first

  Rule: Approval state is explicit

    Scenario: Not yet approved
      Given the plan has no approval
      Then the page says it is awaiting approval and which tickets it holds back

    Scenario: Approved
      Given an approval at the plan's current revision
      Then the page shows who approved it, when and at which revision

    Scenario: A new revision voids the approval
      Given an approval at revision 2
      When the plan is revised to revision 3
      Then the page says the approval no longer applies
      And the plan is awaiting approval again

  Rule: Only a human approves

    Scenario: Approving
      Given the session acts as a human
      When the user approves the plan
      Then the approval is recorded at the revision shown on screen

    Scenario: The plan changed while the user was looking
      Given the user is viewing revision 3
      When the plan becomes revision 4 and the user approves
      Then the approval is refused
      And the user is shown the diff from revision 3 to revision 4

    Scenario: A session that cannot approve
      Given the session does not act as a human
      Then the approve button is disabled with the reason

    Scenario: Work held back by the approval
      Given a policy that holds tickets until the plan is approved
      When the plan is approved
      Then its tickets can be claimed
