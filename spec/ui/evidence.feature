Feature: Evidence
  Evidence is the recorded result of a command: its output, exit code and commit. The screen lets a
  reviewer judge whether a claim is backed.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Evidence

  Rule: Evidence is listed with its claim

    Scenario: A row
      When evidence is listed
      Then the row shows the claim, the command, the exit code, the commit, the ticket it backs and its age

    Scenario: Passing and failing
      Given evidence with exit code 0 and evidence with a non-zero exit code
      Then the first is marked passing and the second failing

    Scenario: Filtering
      When the user filters by ticket, spec or result
      Then only matching evidence is listed

  Rule: Detail shows the proof

    Scenario: Output
      When the user opens evidence
      Then the command output is shown in a monospaced block
      And long output is collapsed with an option to expand

    Scenario: Commit
      Then the commit is shown, and the page says whether it is the repository's current commit

  Rule: Stale evidence is flagged

    Scenario: Evidence outdated by later commits
      Given evidence lists the files it covers
      And later commits touched those files
      Then the evidence is marked stale with the commits that touched them

    Scenario: Evidence that lists no files
      Given evidence that lists no files
      Then it is never marked stale
      And the page says staleness cannot be judged

    Scenario: Nothing is stale
      Given all evidence is current
      Then no stale marker is shown

  Rule: Rerunning needs permission

    Scenario: Rerunning when the server allows commands
      Given the server was started with running commands allowed
      When the user reruns evidence
      Then new evidence is recorded and linked to the old one

    Scenario: Rerunning when the server does not allow commands
      Given the server was not started with running commands allowed
      Then the rerun action is disabled and says how to enable it
