package main

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"time"

	"github.com/spf13/cobra"

	"github.com/tektite-tracker/tektite/internal/server"
)

const (
	defaultServeAddr = "127.0.0.1:7878"
	shutdownGrace    = 10 * time.Second
)

func (a *app) serveCmd() *cobra.Command {
	var addr, actorFlag, corsOrigin string
	var allowRun bool
	cmd := &cobra.Command{
		Use:   "serve",
		Short: "Serve tektite over a local HTTP API",
		Args:  exactArgs(0),
		RunE: func(_ *cobra.Command, _ []string) error {
			svc, err := a.svc()
			if err != nil {
				return err
			}
			actor, warnings := svc.ResolveActor(actorFlag)
			a.warn(warningTexts(warnings))
			ln, err := net.Listen("tcp", addr)
			if err != nil {
				return listenError(addr, err)
			}
			loopback := isLoopback(ln.Addr())
			if !loopback {
				a.printf(a.err, "warning: listening on %s, and tektite does not authenticate requests\n", ln.Addr())
			}
			handler := server.New(server.Options{Service: svc, Actor: actor, AllowRun: allowRun, CORSOrigin: corsOrigin, Version: version, Head: a.headOf(svc.Repo.Root), AnyHost: !loopback, Context: a.ctx})
			srv := &http.Server{Handler: handler, ReadHeaderTimeout: 10 * time.Second}
			a.printf(a.out, "listening on http://%s as %s\n", ln.Addr(), actor)
			return serveUntilDone(a.ctx, srv, ln)
		},
	}
	cmd.Flags().StringVar(&addr, "addr", defaultServeAddr, "address to listen on")
	cmd.Flags().StringVar(&actorFlag, "actor", "", "actor every write is recorded as, resolved like the other commands when not set")
	cmd.Flags().BoolVar(&allowRun, "allow-run", false, "let clients run shell commands to record evidence")
	cmd.Flags().StringVar(&corsOrigin, "cors-origin", "", "allow cross-origin calls from this origin, none by default")
	return cmd
}

func (a *app) headOf(dir string) func() string {
	if a.gitHeadIn == nil {
		return a.gitHead
	}
	return func() string { return a.gitHeadIn(dir) }
}

func listenError(addr string, err error) error {
	var addrErr *net.AddrError
	var dnsErr *net.DNSError
	if errors.As(err, &addrErr) || errors.As(err, &dnsErr) {
		return usage("listen on %s: %v", addr, err)
	}
	return fmt.Errorf("listen on %s: %w", addr, err)
}

func isLoopback(addr net.Addr) bool {
	tcp, ok := addr.(*net.TCPAddr)
	return ok && tcp.IP.IsLoopback()
}

func serveUntilDone(ctx context.Context, srv *http.Server, ln net.Listener) error {
	done := make(chan error, 1)
	go func() { done <- srv.Serve(ln) }()
	select {
	case err := <-done:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return fmt.Errorf("serve: %w", err)
	case <-ctx.Done():
	}
	grace, cancel := context.WithTimeout(context.Background(), shutdownGrace)
	defer cancel()
	if err := srv.Shutdown(grace); err != nil {
		return fmt.Errorf("shut down: %w", err)
	}
	return nil
}
