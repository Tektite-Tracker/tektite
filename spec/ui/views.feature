Feature: Views
  A view is a saved set of filters for the Work list, the Board or the Inbox, kept on this device.

  Background:
    Given a tektite server is running for a repository

  Rule: Views are saved filters

    Scenario: Saving a view
      Given filters are applied on the Work list
      When the user saves them with a name
      Then the view appears in the sidebar under Views

    Scenario: Opening a view
      When the user opens a saved view
      Then the screen opens with those filters

    Scenario: Renaming and deleting
      When the user renames or deletes a view
      Then the sidebar shows the change

    Scenario: A view that matches nothing
      Given the nodes a view matched are gone
      Then it opens with the empty message and still lists its filters

  Rule: Views are personal

    Scenario: Kept on this device
      Given views were saved
      When the user opens the UI on another device
      Then those views are not there

    Scenario: Sharing a view
      When the user copies a view's address
      Then another person who opens it sees the same filters without saving a view

    Scenario: Storage is unavailable
      Given the browser blocks local storage
      Then the UI works and says views cannot be saved
