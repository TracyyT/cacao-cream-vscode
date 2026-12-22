package main

import (
	"errors"
	"fmt"
	"strings"
)

// MaxBatch is the largest batch, in kilograms.
const MaxBatch = 42

type Batch struct {
	Origin string `json:"origin"`
	Weight float64
}

type Roaster interface {
	Roast(b *Batch) error
}

var ErrTooHeavy = errors.New("batch too heavy")

func (b *Batch) Roast(temp int) error {
	if b.Weight > MaxBatch {
		return fmt.Errorf("%w: %.1f kg", ErrTooHeavy, b.Weight)
	}
	b.Origin = strings.ToUpper(b.Origin)
	return nil
}

func main() {
	batches := []Batch{{Origin: "ghana", Weight: 3.5}, {"peru", 50}}
	ch := make(chan string, len(batches))
	for i := range batches {
		go func(b *Batch) {
			if err := b.Roast(130); err != nil {
				ch <- err.Error()
				return
			}
			ch <- b.Origin
		}(&batches[i])
	}
	fmt.Println(<-ch, <-ch, true, nil == nil)
}
