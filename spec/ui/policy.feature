Feature: Policy
  The policy screen shows the gates in `.tektite/policy.md` and what each one blocks. It is read only:
  policy is edited in the repository.

  Background:
    Given a tektite server is running for a repository
    And the UI is open on Policy

  Rule: Gates are listed and explained

    Scenario: A gate
      Then each gate shows its name, its rule and the node kinds it applies to

    Scenario: What a gate blocks
      Then each gate says which action it blocks, such as claim or done

    Scenario: Gates met or not for a node
      When the user picks a node
      Then each gate shows whether it passes for that node and what is missing

    Scenario: No policy file
      Given the repository has no policy
      Then the screen says no gates apply

    Scenario: A malformed policy
      Given a policy with an error
      Then the error is shown with its code

  Rule: The screen is read only

    Scenario: No editing
      Then the UI offers no editing of the policy
      And shows the file path with a copy action
