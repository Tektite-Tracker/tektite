package main

import (
	"fmt"
	"text/tabwriter"

	"github.com/spf13/cobra"

	"github.com/tektite-tracker/tektite/internal/service"
)

func (a *app) eventsCmd() *cobra.Command {
	var in service.EventsInput
	cmd := &cobra.Command{
		Use:   "events",
		Short: "List events across nodes, newest first",
		Args:  exactArgs(0),
		RunE: func(_ *cobra.Command, _ []string) error {
			sv, err := a.svc()
			if err != nil {
				return err
			}
			items, err := sv.Events(in)
			if err != nil {
				return err
			}
			if a.json {
				return a.writeJSON(items)
			}
			w := tabwriter.NewWriter(a.out, 0, 4, 2, ' ', 0)
			for _, it := range items {
				commit := it.Commit
				if commit == "" {
					commit = "-"
				}
				a.printf(w, "%s\t%s\t%s\t%s\t%s\t%s\n", it.At, it.Ref, it.Type, it.Actor, commit, it.ID)
			}
			if err := w.Flush(); err != nil {
				return fmt.Errorf("write events: %w", err)
			}
			return nil
		},
	}
	cmd.Flags().StringVar(&in.Actor, "actor", "", "only events by this actor")
	cmd.Flags().StringVar(&in.Kind, "kind", "", "only events on nodes of this kind")
	cmd.Flags().StringVar(&in.Type, "type", "", "only events of this type")
	cmd.Flags().StringVar(&in.Under, "under", "", "only events on this node and its descendants, unlike ls --under which excludes the node itself")
	cmd.Flags().StringVar(&in.Before, "before", "", "only events older than the event with this id")
	cmd.Flags().IntVar(&in.Limit, "limit", 0, "maximum number of events, 50 when not set")
	cmd.Flags().BoolVar(&in.All, "all", false, "include events on archived nodes")
	return cmd
}
