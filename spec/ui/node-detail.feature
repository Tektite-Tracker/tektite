Feature: Node detail
  A node page shows one node: its markdown, its state and everything attached to it.

  Background:
    Given a tektite server is running for a repository

  Rule: The page has a body and properties

    Scenario: Body and properties
      When the user opens a ticket
      Then the markdown body is shown on one side
      And on the other side its kind, status, priority, labels, parent, links, lease holder and gates

    Scenario: The body is read only
      Then the UI offers no editing of the body
      And shows the file path with a copy action so it can be edited in an editor

    Scenario: Markdown renders safely
      Given a body with a script tag or raw HTML
      Then it is shown as text and not run

    Scenario: Wikilinks and typed links
      Given a body with a wikilink and a node with "blocks" and "implements" links
      Then the wikilink opens the target
      And links show with their inverses, such as blocked-by

    Scenario: A broken link
      Given a link to a node that does not exist
      Then it is shown as a warning and does not stop the page

    Scenario: A malformed node
      Given a node the parser reports diagnostics for
      Then the page shows the node as far as it parsed
      And lists each diagnostic with its code

  Rule: Gates are explained

    Scenario: What is missing for done
      Given a ticket that fails a completion gate
      Then the page shows each gate, whether it passes and what is missing

    Scenario: Nothing missing
      Given a ticket that meets every gate
      Then each gate is shown as passing

  Rule: The page has tabs for what is attached

    Scenario: Evidence tab
      Then it lists the node's evidence with claim, command, exit code and commit

    Scenario: Gaps tab
      Then it lists the open items written in the node's body and the gaps under it
      And whether each is open or closed

    Scenario: History tab
      Then it lists the node's events newest first, each with actor, time and commit

  Rule: Actions use the same rules as the CLI

    Scenario: Setting a status
      When the user sets a status
      Then the status changes and the history gains an event

    Scenario: A refused status change
      When the user sets done and a gate fails
      Then the status does not change
      And the failing gate and what is missing are shown

    Scenario: Adding a note
      When the user adds a note
      Then it appears at the top of the history

    Scenario: Claiming and releasing
      When the user claims an unleased ticket
      Then the page shows the lease and its time left
      And releasing it removes the lease

    Scenario: Adding a link
      When the user links the node to another with a type
      Then the link appears on both nodes

    Scenario: The node changes while open
      When another actor changes the node
      Then the page updates without a reload
      And a half-written note is kept
