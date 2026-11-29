Feature: Agents
  The agents screen shows who is working, on what, and for how long, so a human can see agent activity
  and step in.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Agents

  Rule: Actors are told apart

    Scenario: Humans and automated actors
      Given actors "human:ana" and "agent:claude/session-1"
      Then an actor that starts with "human:" is marked as a human
      And every other actor is marked as automated

    Scenario: Grouping by actor
      Given an agent holds leases on two tickets
      Then both are listed under that agent

  Rule: Activity per agent

    Scenario: Active leases
      Then each lease shows the ticket, the time left and when it was claimed

    Scenario: Recent notes
      Given an agent added notes to its ticket
      Then the latest notes are shown under the agent

    Scenario: Recent evidence
      Given an agent attached evidence
      Then it is listed with its result

    Scenario: An agent with no leases
      Given an agent that finished and holds no lease
      Then it is shown as idle with its last activity

  Rule: Leases end by expiry, release or force-release

    Scenario: Expired leases
      Given a lease that expired
      Then it is marked expired
      And the ticket can be claimed by anyone

    Scenario: Force-releasing a live lease
      Given the session acts as a human
      When the user force-releases an agent's live lease and gives a reason
      Then a confirmation names the agent and the ticket first
      And on confirming the lease is removed
      And the agent's row shows that the lease was released by a human

    Scenario: A session that cannot force-release
      Given the session does not act as a human
      Then the force-release action is disabled with the reason

  Rule: An empty screen explains itself

    Scenario: No agents have acted
      Given no agent has acted
      Then the screen explains how an agent gets work and links to the setup documentation
