Feature: Board
  The board shows tickets as cards in a column per status. Moving a card changes its status, under the
  same rules as the CLI.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on the Board

  Rule: Columns are statuses

    Scenario: Columns
      Then there is one column each for open, active, blocked, review and done
      And dropped tickets are hidden unless the user shows them

    Scenario: A status outside the six
      Given a ticket whose status is not one of the six
      Then an "Other" column appears with that ticket
      And dragging a card into it is not possible

    Scenario: Cards
      When a ticket is shown
      Then its card shows the title, priority, labels, lease holder and blocker count

    Scenario: Scoping the board
      When the user scopes the board to a spec or a plan
      Then only tickets under it are shown
      And the scope is part of the address

  Rule: Moving a card changes status

    Scenario: Dragging a card
      When the user drags a card to another column
      Then the ticket's status changes to that column's status
      And other viewers see the card move

    Scenario: Moving by keyboard
      Given a card is selected
      When the user chooses a status from its menu
      Then the card moves to that column

    Scenario: A move the server refuses
      Given a ticket that fails a completion gate
      When the user drops its card on done
      Then the card returns to its original column
      And the failing gate and what is missing are shown

    Scenario: Another actor moves a card
      When an agent changes a ticket's status elsewhere
      Then the card moves without a reload
      And a card being dragged is not disturbed

    Scenario: Moving a card out of date
      Given the ticket changed while the user was dragging
      When the user drops it
      Then the server's answer is shown
      And the board shows the ticket's real status
