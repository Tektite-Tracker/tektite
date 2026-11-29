Feature: Work list
  The work list is the dense, keyboard-first list of nodes, grouped by status, with filters. It is the
  everyday screen for finding and moving work.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on the Work list

  Rule: Rows are grouped by status

    Scenario: Group order
      Given tickets in every status
      Then the groups appear in the order active, review, blocked, open, done, dropped

    Scenario: A status outside the six
      Given a node whose status is not one of the six
      Then it is listed in an "Other" group after dropped
      And the row shows the status as written

    Scenario: Closed groups start collapsed
      Then the done and dropped groups are collapsed
      And each shows its count

    Scenario: Archived and superseded nodes are hidden
      Given archived nodes and nodes that were superseded
      Then they are not listed unless the user turns on "Show archived" or "Show superseded"

    Scenario: Rows within a group are ordered by priority
      Given tickets with priorities critical, high, medium and low and tickets with no priority
      Then each group lists them in that order with the unprioritised last

  Rule: A row says what matters at a glance

    Scenario: Row contents
      When a ticket is listed
      Then the row shows its status icon, priority, title, labels and parent

    Scenario: A blocked ticket names its blocker
      Given a ticket blocked by another ticket that is not done or dropped
      Then the row shows the blocker's title

    Scenario: A leased ticket shows its holder
      Given a ticket with a live lease
      Then the row shows the holder and the time left

  Rule: Filters narrow the list and live in the address

    Scenario: Filtering by status, priority, kind and label
      When the user filters by status, priority, kind or label
      Then only matching rows are listed
      And several priorities or labels match if any one of them matches

    Scenario: Filtering by ancestor
      When the user filters to descendants of a spec
      Then only nodes under that spec are listed

    Scenario: Filtering to blocked work
      When the user turns on "Blocked"
      Then only nodes held by an unfinished blocker are listed

    Scenario: Filters survive a reload
      Given filters are applied
      When the user reloads the page or shares the address
      Then the same filters apply

    Scenario: Clearing filters
      When the user clears the filters
      Then every node that is not archived or superseded is listed

    Scenario: No match
      Given filters that match nothing
      Then the screen says so and offers to clear the filters

  Rule: Rows can be worked from the keyboard

    Scenario: Opening a detail pane
      When the user selects a row
      Then a detail pane opens beside the list without leaving it

    Scenario: Changing status from the list
      Given a ticket is selected
      When the user chooses a new status
      Then the status changes and the row moves to its new group

    Scenario: A status change the server refuses
      Given a ticket that fails a completion gate
      When the user sets it to done
      Then the row stays in its group
      And the failing gate is shown

    Scenario: Claiming from the list
      Given an unleased ticket is selected
      When the user presses the claim shortcut
      Then the ticket gets a lease for the session actor

    Scenario: Creating from the list
      When the user presses c and enters a title
      Then a ticket is created under the filtered ancestor, if one is set
      And it appears in the open group
