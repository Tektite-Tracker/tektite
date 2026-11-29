Feature: Activity
  Activity is the repository's event log as a feed. It mirrors what `git log -p .tektite` would show.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Activity

  Rule: Events are a feed

    Scenario: An entry
      Then each event shows its actor, what happened, the node and the time
      And the commit when there is one

    Scenario: Order
      Then events are listed newest first

    Scenario: Human and automated actors
      Then entries by actors that start with "human:" and by all other actors are visibly different

    Scenario: Opening an entry
      When the user opens an entry
      Then the node it concerns opens

  Rule: The feed can be filtered

    Scenario: By actor, node kind and event type
      When the user filters by actor, node kind or event type
      Then only matching events are listed
      And the filters are part of the address

    Scenario: Under a node
      When the user opens the activity of one spec
      Then only events for nodes under it are listed

  Rule: The feed is long

    Scenario: Loading more
      Given more events than fit on a screen
      When the user scrolls to the end
      Then older events load

    Scenario: New events
      When an agent acts while the feed is open
      Then the new event appears at the top without moving what the user is reading
