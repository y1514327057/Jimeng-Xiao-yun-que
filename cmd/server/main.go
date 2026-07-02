package main

import (
	"log"
	"pro1/router"
)

func main() {
	r := router.ApiRouter()
	if err := r.Run(":8080"); err != nil {
		log.Fatal(err)
	}
}
