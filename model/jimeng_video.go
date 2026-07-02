package model

//即梦视频生成

type JimengVideoModel string

const (
	JimengVideoSeedance20Mini JimengVideoModel = "Dreamina Seedance 2.0 Mini"
	JimengVideoSeedance20Fast JimengVideoModel = "Dreamina Seedance 2.0 Fast"
	JimengVideoSeedance20     JimengVideoModel = "Dreamina Seedance 2.0"
	JimengVideoSeedance15Pro  JimengVideoModel = "Dreamina Seedance 1.5 Pro"
	JimengVideoSeedance10     JimengVideoModel = "Dreamina Seedance 1.0"
	JimengVideoSeedance10Fast JimengVideoModel = "Dreamina Seedance 1.0 Fast"
)

type JimengVideoReferenceMode string

const (
	JimengVideoReferenceFull       JimengVideoReferenceMode = "full"
	JimengVideoReferenceFirstLast  JimengVideoReferenceMode = "first_last"
	JimengVideoReferenceMultiFrame JimengVideoReferenceMode = "multi_frame"
	JimengVideoReferenceNone       JimengVideoReferenceMode = "none"
)

type JimengVideoAspectRatio string

const (
	JimengVideoAspect21x9 JimengVideoAspectRatio = "21:9"
	JimengVideoAspect16x9 JimengVideoAspectRatio = "16:9"
	JimengVideoAspect4x3  JimengVideoAspectRatio = "4:3"
	JimengVideoAspect1x1  JimengVideoAspectRatio = "1:1"
	JimengVideoAspect3x4  JimengVideoAspectRatio = "3:4"
	JimengVideoAspect9x16 JimengVideoAspectRatio = "9:16"
)

type JimengVideoResolution string

const (
	JimengVideoResolution720P JimengVideoResolution = "720p"
)

type JimengVideoOptions struct {
	Prompt string `json:"prompt"`

	ReferenceURLs []string                 `json:"reference_urls"`
	ReferenceMode JimengVideoReferenceMode `json:"reference_mode"`

	Model      JimengVideoModel       `json:"model"`
	Ratio      JimengVideoAspectRatio `json:"ratio"`
	Resolution JimengVideoResolution  `json:"resolution"`

	DurationSec int `json:"duration_sec"`

	MentionElements []string `json:"mention_elements"`
	AutoSubmit      bool     `json:"auto_submit"`
}

func IsValidJimengVideoDuration(durationSec int) bool {
	return durationSec >= 4 && durationSec <= 15
}
