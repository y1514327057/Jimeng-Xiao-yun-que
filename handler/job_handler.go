package handler

import (
	"net/http"
	"pro1/model"
	"pro1/repository"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

func Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"ok": true,
	})
}

// 获得 JOB 之后
// 1. 保存任务，状态为 pending
// 2. 返回 job_id 给用户
// 3. 后台 worker 后续领取任务
//
// worker 流程：
// 1. 轮询 pending 任务
// 2. 找到有额度的账号并锁定
// 3. 执行自动化脚本
// 4. 成功后写入 result_video_url
// 5. 失败后写入 error_message
var aiVideoRepo = repository.NewAiVideo()

// 视频生成模块
func AiGenerateVideo(c *gin.Context) {
	var req model.CreateJobRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}
	now := time.Now()

	//构造一个JOB
	job := model.Job{
		ID:          "job_" + strconv.FormatInt(now.UnixNano(), 10),
		Provider:    req.Provider,
		Mode:        req.Mode,
		JimengVideo: req.JimengVideo,
		Status:      model.JobStatusPending,
		CallbackURL: req.CallbackURL,
		Extra:       req.Extra,
		CreatedAt:   now,
		UpdatedAt:   now,
	}
	aiVideoRepo.CreateJob(job)
	c.JSON(http.StatusOK, gin.H{
		"job":    job,
		"job_id": job.ID,
		"status": job.Status,
	})

}

func GetJob(c *gin.Context) {
	id := c.Param("id")
	job, ok := aiVideoRepo.GetJob(id)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "job not found",
		})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"job": job,
	})
}

func ListJobs(c *gin.Context) {
	jobs := aiVideoRepo.ListJobs()

	c.JSON(http.StatusOK, gin.H{
		"jobs": jobs,
	})
}

func ClaimPendingWorker(c *gin.Context) {
	job, ok := aiVideoRepo.ClaimPendingJob()
	if !ok {
		c.JSON(http.StatusOK, gin.H{
			"job": nil,
		})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"job": job,
	})
}
