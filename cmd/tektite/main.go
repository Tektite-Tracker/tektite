package main

import (
	"context"
	"crypto/rand"
	"io"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/tektite-tracker/tektite/internal/gitcli"
)

func main() {
	cwd, err := os.Getwd()
	if err != nil {
		cwd = "."
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		stop()
	}()
	git := gitcli.Git{Dir: cwd}
	code := run(os.Args[1:], env{
		ctx:          ctx,
		in:           os.Stdin,
		out:          os.Stdout,
		err:          os.Stderr,
		cwd:          cwd,
		now:          time.Now,
		rand:         rand.Reader,
		getenv:       os.Getenv,
		interactive:  interactive(os.Stdin, os.Stdout),
		gitUser:      git.User,
		gitHead:      git.Head,
		gitDirty:     git.Dirty,
		gitLog:       git.CommitsSince,
		gitCommitsOf: git.CommitsOf,
	})
	stop()
	os.Exit(code)
}

func interactive(in io.Reader, out io.Writer) bool {
	return isTerminal(in) && isTerminal(out)
}

func isTerminal(v any) bool {
	f, ok := v.(*os.File)
	if !ok {
		return false
	}
	info, err := f.Stat()
	return err == nil && info.Mode()&os.ModeCharDevice != 0
}
