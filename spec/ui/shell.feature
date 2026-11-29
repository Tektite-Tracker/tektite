Feature: Shell
  The shell is the frame around every screen: connection to a tektite server, navigation, the command
  palette, keyboard shortcuts, live updates, settings and the shared loading, empty and error states.
  The UI never reads .tektite/ itself, everything comes from the tektite HTTP API.

  Background:
    Given a tektite server is running for a repository

  Rule: The UI connects to one repository at a time

    Scenario: Connecting to a local server
      Given the UI has no saved connection
      When the user opens the UI
      Then it connects to the local server address
      And the sidebar shows the repository name

    Scenario: Switching to another server
      Given the UI is connected to a server
      When the user enters the address of another server in the connection settings
      Then the UI reloads its data from that server
      And the previous repository's data is no longer shown

    Scenario: The server is unreachable
      Given the UI is open
      When the server stops responding
      Then a connection error with a retry action replaces the screen content
      And the last data shown is not presented as current

    Scenario: The server speaks an incompatible API version
      Given the server reports an API version the UI does not support
      When the UI connects
      Then it shows both versions and blocks every screen
      And it tells the user to update tektite or the UI

  Rule: Navigation is a sidebar and breadcrumbs

    Scenario: The sidebar lists every screen
      When the user opens any screen
      Then the sidebar lists Inbox, My work, Work, Board, Specs, Evidence, Gaps, Agents, Health, Activity, Policy and Views
      And the current screen is marked as active

    Scenario: The inbox shows how many items need the user
      Given 3 nodes are waiting on a human
      When the user looks at the sidebar
      Then the Inbox entry shows the number 3

    Scenario: Breadcrumbs follow the parent chain
      Given a ticket whose parent is a plan whose parent is a spec
      When the user opens the ticket
      Then the breadcrumbs show the spec, the plan and the ticket
      And each breadcrumb opens that node

    Scenario: A node opens by any unambiguous reference
      Given a node "retry-uploads-zst" that was later retitled
      When the user opens the address for the reference "zst"
      Then the node opens

    Scenario: An unknown address
      When the user opens an address that matches no screen or node
      Then a not found page is shown with a link to the Inbox

    Scenario: The sidebar collapses
      When the user collapses the sidebar
      Then screens remain reachable by their icons and by the command palette
      And the choice is remembered on this device

  Rule: The command palette reaches everything

    Scenario: Opening the palette
      When the user presses Cmd+K
      Then the palette opens with focus in its input
      And pressing Escape closes it and restores the previous focus

    Scenario: Finding a node
      Given nodes titled "Retry failed uploads" and "Retry policy"
      When the user types "retry" in the palette
      Then both nodes are listed with their kind and status
      And choosing one opens it

    Scenario: Going to a screen
      When the user types "health" in the palette
      Then the Health screen is offered
      And choosing it opens that screen

    Scenario: Acting on the open node
      Given the user is viewing a ticket
      When the user opens the palette
      Then actions for that ticket are offered: set status, claim, add note and copy reference

    Scenario: An action the server refuses
      Given the user is viewing a ticket that fails a completion gate
      When the user picks set status done in the palette
      Then the palette shows the gate that blocks it and what is missing
      And the ticket's status does not change

    Scenario: Creating a node
      When the user picks create ticket in the palette and enters a title
      Then the ticket is created under the node currently in view, if any
      And it opens

  Rule: The keyboard drives lists

    Scenario: Moving through a list
      Given a list screen with several rows
      When the user presses j and then k
      Then the selection moves down one row and back up one row

    Scenario: Opening and leaving a row
      Given a row is selected
      When the user presses Enter
      Then the row's node opens
      And pressing Escape returns to the list with the same row selected

    Scenario: Showing the shortcuts
      When the user presses ?
      Then a list of the shortcuts for the current screen is shown

    Scenario: Shortcuts do not fire while typing
      Given focus is in a text input
      When the user types the letter j
      Then the letter is entered and no selection moves

  Rule: Screens stay current without a reload

    Scenario: A file changes on disk
      Given a list screen is open
      When an agent changes a node's status through the CLI
      Then the row updates without a reload
      And the user's selection and scroll position are kept

    Scenario: Live updates are lost
      Given live updates are connected
      When the connection for updates drops
      Then the footer shows that updates are paused
      And the UI reconnects and refetches when it can

  Rule: The footer tells the user the facts of the session

    Scenario: The footer status bar
      When the user opens any screen
      Then the footer shows the connection state, the actor the server acts as and the API version

    Scenario: The server acts as a non-human actor
      Given the server acts as an actor that does not start with "human:"
      When the user opens a screen with a human-only action
      Then the action is disabled with the reason that the session is not a human

  Rule: Settings are per device

    Scenario: Choosing a theme
      When the user picks dark, light or system in settings
      Then the whole UI uses that theme
      And the choice is remembered on this device

    Scenario: Choosing a language
      When the user picks Spanish in settings
      Then all UI text is shown in Spanish
      And text that has no Spanish translation is shown in English

    Scenario: Content is not translated
      Given the UI is in Spanish
      When the user opens a node written in English
      Then its title and body stay as written

  Rule: Every screen has loading, empty and error states

    Scenario: Loading
      When a screen's data has not arrived yet
      Then a placeholder in the shape of the content is shown
      And no spinner replaces the whole page

    Scenario: Empty
      When a list has no rows
      Then a short message says why it is empty and what to do next

    Scenario: A request fails
      When a request fails with an error from the server
      Then the screen shows the server's message
      And offers a retry

    Scenario: A policy gate refuses an action
      When the server refuses an action with a policy violation
      Then the UI shows which gate failed and what is missing
      And nothing on screen is changed
