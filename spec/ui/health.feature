Feature: Health
  The health screen shows what `tektite check` reports: policy violations, malformed files and stale
  evidence, so a reviewer can trust or distrust the data.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Health

  Rule: Findings are grouped by severity

    Scenario: Counts
      Then errors, warnings and notes are counted at the top

    Scenario: A finding
      When a finding is listed
      Then it shows its code, message, the node and the file path

    Scenario: Opening the node
      When the user opens a finding
      Then the node it concerns opens

    Scenario: A repository with no findings
      Given a repository with no findings
      Then the screen says the repository is healthy

  Rule: Policy violations are called out

    Scenario: Data that skips the rules
      Given a ticket is done without the evidence a gate requires
      Then the violation is listed with the gate it breaks and the ticket

  Rule: Stale evidence is optional work

    Scenario: Including the stale check
      When the user turns on the stale check
      Then evidence outdated by later commits is added to the findings

    Scenario: The stale check is slower
      Then the screen shows it is running and does not block the other findings

  Rule: The screen follows changes

    Scenario: A finding is fixed
      Given a finding is listed
      When the node is fixed on disk
      Then the finding disappears without a reload
