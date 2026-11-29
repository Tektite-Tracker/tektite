Feature: Gaps
  A gap is a node of kind gap: something known to be left open, with its own status. It blocks the
  nodes it links to with "blocks". An open item is a different thing: a checklist-style item written
  inside another node's body, which blocks that node from being done until it is closed with
  evidence. The screen lists both, told apart.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Gaps

  Rule: Both kinds are listed, told apart

    Scenario: Open gaps
      When the user opens Gaps
      Then open gaps and open items are listed
      And each row says whether it is a gap or an open item in a node's body, and in which node

    Scenario: What a gap blocks
      Given a gap that blocks two tickets and an open item in a third ticket
      Then the first row names the two tickets
      And the second row names the third ticket as blocked from done

    Scenario: Closed gaps
      Given closed gaps and closed open items
      Then they are hidden unless the user shows closed gaps

    Scenario: Filtering
      When the user filters by spec or plan
      Then only gaps under it are listed

  Rule: Closing depends on what it is

    Scenario: Closing a gap
      Given the session acts as a human
      When the user marks a gap done
      Then it is closed
      And is only refused if a policy gate requires evidence, in which case the missing evidence is shown

    Scenario: Closing an open item with evidence
      When the user closes an open item and picks passing evidence that targets its node
      Then the gap is closed and shows that evidence

    Scenario: Closing an open item without evidence
      When the user tries to close an open item without choosing evidence
      Then the gap stays open
      And the UI says passing evidence for that node is required

    Scenario: Closing unblocks tickets
      Given a ticket held only by one gap
      When the gap is closed
      Then the ticket is no longer shown as blocked or held

  Rule: Gaps can be raised

    Scenario: Creating a gap
      When the user creates a gap under a node with a title
      Then it appears in the list as open
