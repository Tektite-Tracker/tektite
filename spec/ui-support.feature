Feature: Support for the web UI
  Changes to the binary so that the read models and verbs behind the API can answer what the web UI
  shows. They are specified here because they change the CLI and the MCP server too, not only the API.

  Background:
    Given a repository with a .tektite/ directory

  Rule: A body checklist item that blocks a node is an open item, not a gap

    Scenario: A checklist item with a block id is an open item
      Given a node body containing
        """
        - [ ] <!-- g:01HZ3KB2 --> missing retry on 429
        """
      When the node is parsed
      Then the node has an open item "01HZ3KB2" with text "missing retry on 429"
      And the same item is not reported as a gap

    Scenario: A hand-written open items section
      Given a node body with a section "## Open items" containing checklist items
      When the node is parsed
      Then each item is an open item

    Scenario: The old section name still works
      Given a node body with a section "## Gaps" containing checklist items
      When the node is parsed
      Then each item is an open item
      And `tektite check` reports a note that the section should be renamed

    Scenario: Closing an open item
      Given an open item "01HZ3KB2" and an evidence node targeting it
      When an actor runs `tektite close-item auth-retry-3fa#01HZ3KB2 --evidence retry-banner-shot-5de`
      Then a close event is appended referencing the evidence
      And the item is shown as closed

    Scenario: The old command still works for now
      When an actor runs `tektite close-gap` with the same arguments
      Then it behaves like `tektite close-item`
      And prints a note that close-gap is deprecated

    Scenario: The completion gate is renamed
      Given a policy gate with the rule "no-open-items"
      When a ticket with an open item is set to done
      Then the command exits with code 5 and names the open item
      And the old rule name "no-open-gaps" is still accepted with a note

    Scenario: A gap node is unchanged
      Given a node of kind gap
      When an actor sets it to done
      Then the node is closed without evidence unless a policy gate requires it

    Scenario: Output uses the new names
      When a node with open items is shown
      Then the output and the JSON list them as open items
      And the MCP tool is named "tektite_close_item"

  Rule: A human can force-release a lease

    Scenario: Force-releasing a live lease
      Given a ticket claimed by "agent:a" with a live lease
      When "human:ana" runs `tektite release auth-retry-3fa --force --reason "agent stuck"`
      Then a release event is appended with the actor, the reason and a note that it was forced
      And the node has no holder

    Scenario: A reason is required
      When "human:ana" runs `tektite release auth-retry-3fa --force` without a reason
      Then the command exits with code 2
      And no event is appended

    Scenario: Only a human can force
      Given a ticket claimed by "agent:a"
      When "agent:b" runs `tektite release auth-retry-3fa --force --reason "x"`
      Then the command exits with code 5
      And no event is appended

    Scenario: Releasing without force is unchanged
      Given a ticket claimed by "agent:a"
      When "agent:b" runs `tektite release auth-retry-3fa`
      Then no event is appended
      And the command exits with code 4

    Scenario: The history shows the force
      When a force-released node is shown
      Then its history says the lease of "agent:a" was released by "human:ana" with the reason

  Rule: Approving an old revision is a conflict

    Scenario: The plan moved on
      Given a plan at revision 4
      When "human:ana" runs `tektite approve` for revision 3
      Then the command exits with code 4
      And no event is appended
      And the message names the current revision

  Rule: Read models carry what a screen needs

    Scenario: Lease start and length
      Given a ticket with a live lease
      When the node is shown with --json
      Then the lease has its holder, when it started, its length and when it expires

    Scenario: Revisions and approvals are shown
      Given a plan with revisions and an approval at revision 2
      When the node is shown with --json
      Then each revision has its number, author and time
      And each approval has its actor, time and revision

    Scenario: The diff is available to every front end
      When a front end asks for the diff between two revisions
      Then it gets the same lines that `tektite diff` prints

    Scenario: Gate results for a node
      When `tektite policy explain` runs for a node
      Then each gate shows the action it blocks, whether it is met and what is missing

    Scenario: Check problems name their node
      Given a problem found in a node's file
      When `tektite check --json` runs
      Then the problem has the node's reference as well as its path

    Scenario: How long a node has waited
      Given a ticket that went to review two hours ago
      When `tektite ls --needs review --json` runs
      Then the ticket says it has been waiting since then

    Scenario: A plan waits since its last revision
      Given a plan whose current revision has no approval
      When `tektite ls --needs approval --json` runs
      Then the plan says it has been waiting since that revision

    Scenario: Links show their inverse
      Given a ticket that blocks another
      When the other is shown with --json
      Then it has a "blocked-by" link to the first

    Scenario: Stale evidence is a structured finding
      Given evidence that lists files and later commits touched them
      When `tektite check --stale --json` runs
      Then the finding has the evidence reference, the files and the commits as fields

  Rule: Events can be read across nodes

    Scenario: Listing events
      Given events by several actors on several nodes
      When a user runs `tektite events --json`
      Then every event is listed newest first with its actor, type, time, node reference and commit

    Scenario: The commit of an event
      Given an event file committed in a known commit
      When events are listed
      Then the event shows that commit
      And an event not yet committed shows no commit

    Scenario: Filtering events
      When a user passes --actor, --kind, --type or --under
      Then only matching events are listed

    Scenario: Paging events
      Given more events than the limit
      When a user passes --limit and then --before with the cursor of the last event
      Then the next page starts after that event

    Scenario: Archived nodes are included on request
      Given events on an archived node
      When a user runs `tektite events` with and without --all
      Then they are listed only with --all
