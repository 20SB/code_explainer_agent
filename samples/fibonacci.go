// Package main demonstrates a concurrent Fibonacci number generator
// using goroutines and channels.
package main

import (
	"fmt"
	"sync"
)

// fibonacci returns a channel that yields the first n Fibonacci numbers.
func fibonacci(n int) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		a, b := 0, 1
		for i := 0; i < n; i++ {
			ch <- a
			a, b = b, a+b
		}
	}()
	return ch
}

// sumChannel reads all values from a channel and returns their sum.
func sumChannel(ch <-chan int, wg *sync.WaitGroup, result *int) {
	defer wg.Done()
	for v := range ch {
		*result += v
	}
}

func main() {
	const count = 15

	ch := fibonacci(count)

	var wg sync.WaitGroup
	var total int

	wg.Add(1)
	go sumChannel(ch, &wg, &total)
	wg.Wait()

	fmt.Printf("First %d Fibonacci numbers sum to %d\n", count, total)
}
