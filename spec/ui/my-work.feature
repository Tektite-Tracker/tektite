Feature: My work
  My work shows what the connected actor and the agents are doing right now, based on leases and
  recent activity.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on My work

  Rule: Work is split by who holds it

    Scenario: Work I hold
      Given the session actor holds a lease on a ticket
      Then the ticket is listed under "Mine"

    Scenario: Work agents hold
      Given an agent holds a lease on a ticket
      Then the ticket is listed under "Agents"
      And the row shows the agent's name

    Scenario: Recently touched by me
      Given the session actor recently added a note or changed a status
      Then the node is listed under "Recent"

  Rule: Leases are visible and expire

    Scenario: A lease countdown
      Given a ticket has a 30 minute lease with 10 minutes left
      Then the row shows the time left
      And the time left updates while the screen is open

    Scenario: An expired lease
      Given a lease has expired
      Then the row is marked expired
      And any actor can claim the ticket

    Scenario: A heartbeat extends the lease
      Given an agent sends a heartbeat for its ticket
      Then the countdown restarts without a reload

  Rule: The human can step in

    Scenario: Force-releasing a lease
      Given the session acts as a human
      And an agent holds a live lease on a ticket
      When the user force-releases the lease and gives a reason
      Then a confirmation names the ticket and the agent first
      And on confirming the ticket is no longer leased
      And the history records who released it and why

    Scenario: A reason is required
      When the user force-releases a lease without a reason
      Then the lease is kept
      And the UI says a reason is required

    Scenario: A session that cannot force-release
      Given the session does not act as a human
      Then the force-release action is disabled with the reason

    Scenario: Claiming a ticket
      Given an unleased ticket
      When the user claims it
      Then the ticket is listed under "Mine" with a new lease

    Scenario: Claiming a ticket someone else holds
      Given an agent holds a live lease on a ticket
      When the user tries to claim it
      Then the UI shows who holds it and until when
      And the ticket's lease does not change

  Rule: An empty screen explains itself

    Scenario: No active work
      Given there are no leases and no recent activity
      Then the screen says no work is in progress
      And links to the Work list
