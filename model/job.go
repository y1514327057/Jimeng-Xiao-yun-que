package model

import "time"

type Provider string

const (
	ProviderJimeng     Provider = "jimeng"
	ProviderXiaoyunque Provider = "xiaoyunque"
)

type GenerateMode string

const (
	ModeImage GenerateMode = "image"
	ModeVideo GenerateMode = "video"
)

type JobStatus string

const (
	JobStatusPending   JobStatus = "pending"
	JobStatusRunning   JobStatus = "running"
	JobStatusSucceeded JobStatus = "succeeded"
	JobStatusFailed    JobStatus = "failed"
)

type CreateJobRequest struct {
	Provider Provider     `json:"provider" binding:"required"`
	Mode     GenerateMode `json:"mode" binding:"required"`

	JimengImage *JimengImageOptions `json:"jimeng_image,omitempty"`
	JimengVideo *JimengVideoOptions `json:"jimeng_video,omitempty"`

	CallbackURL string         `json:"callback_url,omitempty"`
	Extra       map[string]any `json:"extra,omitempty"`
}

type Job struct {
	ID       string       `json:"id"`
	Provider Provider     `json:"provider"`
	Mode     GenerateMode `json:"mode"`

	JimengImage *JimengImageOptions `json:"jimeng_image,omitempty"`
	JimengVideo *JimengVideoOptions `json:"jimeng_video,omitempty"`

	Status JobStatus `json:"status"`

	ResultURL      string `json:"result_url,omitempty"`
	ResultVideoURL string `json:"result_video_url,omitempty"`
	ResultImageURL string `json:"result_image_url,omitempty"`
	LocalFilePath  string `json:"local_file_path,omitempty"`
	ErrorMessage   string `json:"error_message,omitempty"`

	CallbackURL string         `json:"callback_url,omitempty"`
	Extra       map[string]any `json:"extra,omitempty"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
