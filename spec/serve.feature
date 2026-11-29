Feature: HTTP API
  `tektite serve` exposes tektite over a versioned local HTTP API so a UI can read and change a repository
  without touching .tektite/. Every endpoint calls the same read models and services as the CLI and the
  MCP server, so the results, the refusals and the policy gates are the same. The OpenAPI document is
  the contract.

  Background:
    Given a repository with a .tektite/ directory

  Rule: The server starts safely

    Scenario: Binding to the local machine by default
      When a user runs `tektite serve`
      Then the server listens on 127.0.0.1
      And prints the address it listens on

    Scenario: Binding elsewhere is explicit
      When a user runs `tektite serve --addr 0.0.0.0:8080`
      Then the server listens on that address
      And prints a warning that tektite does not authenticate requests

    Scenario: Cross-origin requests are refused by default
      When a browser page from another origin calls the API
      Then the response carries no cross-origin permission

    Scenario: Allowing one origin
      When a user runs `tektite serve --cors-origin http://localhost:5173`
      Then calls from that origin are allowed and calls from any other origin are not

    Scenario: The server needs a repository
      When a user runs `tektite serve` outside a repository with a .tektite/ directory
      Then the command exits with code 3 and says so

  Rule: The server describes itself

    Scenario: The status endpoint
      When a client requests GET /api/v1/status
      Then the answer has the API version, the tektite version, the repository name, the current commit, the actor the server acts as and whether running commands is allowed

    Scenario: The OpenAPI document
      When a client requests GET /openapi.json
      Then the answer is the OpenAPI 3.1 document of this server's version
      And it is the same document that is attached to the release

    Scenario: Versioned paths
      Then every endpoint other than /openapi.json lives under /api/v1

  Rule: The server acts as one actor

    Scenario: The actor comes from the command line
      When a user runs `tektite serve --actor human:ana`
      Then every write the server makes records "human:ana"

    Scenario: A request cannot change the actor
      When a client sends an actor in a header or a body
      Then it is ignored
      And the write records the server's actor

    Scenario: Human-only rules apply to the server's actor
      Given the server acts as "agent:claude"
      When a client asks to approve a plan
      Then the answer is a policy refusal and no event is appended

    Scenario: No actor given
      When a user runs `tektite serve` without --actor
      Then the server resolves the actor the same way the CLI does
      And the status endpoint reports it

  Rule: Reads match the CLI

    Scenario: Listing nodes
      When a client requests GET /api/v1/nodes with filters for kind, status, label, priority, under, needs, blocked, archived and superseded
      Then the answer is the same list as `tektite ls --json` with those flags

    Scenario: Showing a node
      When a client requests GET /api/v1/nodes/{ref}
      Then the answer is the same document as `tektite show {ref} --json`
      And any unambiguous reference resolves

    Scenario: An unknown or ambiguous reference
      When a client requests a node that does not exist or a reference that matches two nodes
      Then the answer is 404 for the first and 400 for the second
      And both carry the error body

    Scenario: Context, next and check
      When a client requests the context of a node, the next ticket or the check results
      Then each answer matches the corresponding CLI command with --json

    Scenario: Policy
      When a client requests the policy or the policy explanation for a node
      Then the answer lists each gate with its rule, its kinds, the action it blocks, whether it is met for the node and what is missing

  Rule: Reads go beyond the CLI where the UI needs it

    Scenario: Events across nodes
      When a client requests GET /api/v1/events
      Then the answer lists events from every node, newest first
      And each event has its id, actor, type, time, node reference and commit

    Scenario: Filtering and paging events
      When a client filters events by actor, node kind, event type or ancestor and passes a cursor
      Then only matching events are returned, a page at a time
      And the answer carries the cursor for the next page

    Scenario: Revisions and approvals
      When a client requests the revisions of a plan
      Then each revision has its number, author and time
      And each approval has its actor, time and the revision it applies to

    Scenario: A revision diff
      When a client requests the diff between two revisions of a plan
      Then the answer is the line differences, as `tektite diff` prints

    Scenario: Evidence output
      When a client requests the output of an evidence node
      Then the answer is the stored output
      And a missing output is a 404

    Scenario: Waiting items
      When a client lists nodes that need a human
      Then each one says since when it has been waiting

    Scenario: Lease details
      When a client shows a node with a lease
      Then the lease has its holder, when it started, its length and when it expires

    Scenario: Links with their inverses
      When a client shows a node that is the target of a "blocks" link
      Then the link is shown as "blocked-by" with the source node

  Rule: Writes use the services

    Scenario: A write appends the same event as the CLI
      When a client posts a status change to a node
      Then a set-status event is appended with the server's actor
      And the answer names the event and its path

    Scenario: Every verb has an endpoint
      Then there are write endpoints for new, set-status, note, link, unlink, claim, heartbeat, release, approve, revise, attach-evidence, rerun and close-item

    Scenario: Running commands needs permission
      Given the server was not started with --allow-run
      When a client asks to attach evidence by running a command or to rerun evidence
      Then the answer is a refusal with kind "forbidden"
      And no command runs

    Scenario: Running commands when allowed
      Given the server was started with --allow-run
      When a client asks to rerun evidence
      Then the command runs and new evidence is recorded

  Rule: Errors are structured

    Scenario: The error body
      When any request fails
      Then the body has the kind, the message and the hint
      And a policy refusal also lists the failed gates with their name, rule, reason and items
      And a write that succeeded with warnings lists them as diagnostics

    Scenario: Kinds map to statuses
      Then usage errors are 400, not found 404, conflict 409, policy 422 and forbidden 403

    Scenario: A lease held by someone else
      Given a ticket with a live lease held by another actor
      When a client claims it
      Then the answer is a conflict that names the holder and when the lease ends

  Rule: Clients are told about changes

    Scenario: A change stream
      When a client connects to GET /api/v1/changes
      Then it receives server-sent events

    Scenario: A file changes on disk
      Given a client is connected to the change stream
      When any file under .tektite/ changes, whoever changed it
      Then the client receives a change event naming the node references and what changed: node, event or policy

    Scenario: Bursts are combined
      When many files change within a short time
      Then the client receives one change event covering them

    Scenario: The stream stays open
      Then the server sends a comment line at a regular interval so idle connections are kept

    Scenario: A client that reconnects
      Given a client lost the stream
      When it reconnects
      Then it receives a first event telling it to refetch everything

  Rule: The server is safe to leave running

    Scenario: Concurrent writes
      When two clients write at the same time
      Then both writes succeed or the second is refused as a conflict
      And no event file is damaged

    Scenario: Shutting down
      When the server receives an interrupt
      Then it finishes the writes in progress and exits with code 0
