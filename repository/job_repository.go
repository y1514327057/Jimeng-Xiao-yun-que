package repository

import (
	"pro1/model"
	"sync"
	"time"
)

type AiVideo struct {
	mu   sync.RWMutex
	jobs map[string]model.Job
}

func NewAiVideo() *AiVideo {
	return &AiVideo{
		jobs: make(map[string]model.Job),
	}
}

func (a *AiVideo) CreateJob(job model.Job) model.Job {
	a.mu.Lock()
	defer a.mu.Unlock()

	a.jobs[job.ID] = job
	return job
}
func (a *AiVideo) GetJob(id string) (model.Job, bool) {
	a.mu.RLock()
	defer a.mu.RUnlock()

	job, ok := a.jobs[id]
	return job, ok
}
func (a *AiVideo) ListJobs() []model.Job {
	a.mu.RLock()
	defer a.mu.RUnlock()

	jobs := make([]model.Job, 0, len(a.jobs))
	for _, job := range a.jobs {
		jobs = append(jobs, job)
	}

	return jobs
}

func (a *AiVideo) ClaimPendingJob() (model.Job, bool) {
	a.mu.Lock()
	defer a.mu.Unlock()
	for id, job := range a.jobs {
		if job.Status == model.JobStatusPending {
			job.Status = model.JobStatusRunning
			job.UpdatedAt = time.Now()
			a.jobs[id] = job
			return job, true
		}
	}
	return model.Job{}, false
}
