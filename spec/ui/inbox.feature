Feature: Inbox
  The inbox lists everything that is waiting on a human, in the same three groups as
  `tektite ls --needs`: approval, override and review.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on the Inbox

  Rule: Items are grouped by what they need

    Scenario: Plans awaiting approval
      Given a policy with a plan-approval gate
      And a plan with no approval at its current revision
      Then the plan is listed under "Approval"

    Scenario: No approval gate means no approval items
      Given a policy without a plan-approval gate
      Then no plan is listed under "Approval"

    Scenario: Tickets in review
      Given a ticket with status review
      Then it is listed under "Review"

    Scenario: Tickets in review that fail a gate
      Given a ticket with status review that fails a completion gate
      Then it is listed under "Override"
      And the row names the failing gate

    Scenario: A ticket can appear in two groups
      Given a ticket in review that fails a completion gate
      Then it is listed under both "Review" and "Override"

    Scenario: Closed nodes never appear
      Given a plan that is done or dropped
      Then it is not listed under "Approval"

  Rule: Rows give enough to decide

    Scenario: A row summary
      When a node is listed
      Then the row shows its kind, title, status, parent and how long it has waited

    Scenario: Previewing without leaving the inbox
      When the user selects a row
      Then a detail pane shows the node, its gate state and its latest evidence
      And the list keeps its place

  Rule: Acting clears the item

    Scenario: Approving a plan from the inbox
      Given the session acts as a human
      When the user approves a listed plan
      Then the approval is recorded at the plan's current revision
      And the plan leaves the "Approval" group without a reload

    Scenario: A session that cannot approve
      Given the session does not act as a human
      Then the approve action is disabled with the reason

    Scenario: Another actor clears the item
      Given a plan is listed under "Approval"
      When someone else approves it elsewhere
      Then the plan leaves the inbox without a reload

    Scenario: Overriding a gate asks for a reason
      Given the session acts as a human
      When the user overrides the gate on a listed ticket
      Then a reason is required
      And the override is recorded with that reason

  Rule: The inbox can be narrowed

    Scenario: Filtering by kind, label or ancestor
      When the user filters by kind, label or under a spec
      Then only matching items are listed
      And the filter is part of the address

    Scenario: The sidebar count ignores the filter
      Given a filter hides some items
      Then the Inbox count in the sidebar still counts every item that needs a human

  Rule: An empty inbox is good news

    Scenario: Nothing needs the user
      Given no node is waiting on a human
      Then the screen says nothing needs attention
      And links to My work
