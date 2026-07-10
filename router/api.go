package router

import (
	"pro1/handler"

	"github.com/gin-gonic/gin"
)

func ApiRouter() *gin.Engine {
	r := gin.Default()

	r.GET("/health", handler.Health)
	r.POST("/jobs", handler.AiGenerateVideo)
	r.GET("/jobs", handler.ListJobs)
	r.GET("/jobs/:id", handler.GetJob)

	r.POST("/worker/jobs/claim",handler.ClaimPendingWorker)
	return r
}
