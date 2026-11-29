Feature: Specs
  Specs are the UI's projects: a spec rolls up the progress of the plans and tickets under it.

  Background:
    Given a tektite server is running for a repository

  Rule: The spec list shows progress

    Scenario: Listing specs
      When the user opens Specs
      Then each spec shows its title, status, progress, open gaps and plans awaiting approval

    Scenario: Progress counts finished tickets
      Given a spec with 10 tickets of which 4 are done and 2 are dropped
      Then its progress is 4 of 8

    Scenario: Specs with no tickets
      Given a spec with no tickets
      Then its progress shows no tickets yet

    Scenario: Archived specs
      Given an archived spec
      Then it is hidden unless the user shows archived

  Rule: The spec page is an overview

    Scenario: Contents
      When the user opens a spec
      Then the page shows its body, its plans and tickets as a tree and its properties

    Scenario: Plans show their approval state
      Given a plan with no approval at its current revision
      Then the tree marks it as awaiting approval
      And one with a valid approval is marked approved at its revision

    Scenario: Open gaps
      Given gaps under the spec
      Then the page lists the open ones and what each blocks

    Scenario: Progress by status
      Then the page shows how many tickets are in each status

    Scenario: Creating under a spec
      When the user creates a plan or ticket from the spec page
      Then the new node is a child of the spec
