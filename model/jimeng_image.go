package model

//即梦图片逻辑
//生成模型
type JimengImageModel string

const (
	JimengImageGPTImage2  JimengImageModel = "GPT Image 2"
	JimengImage50Lite     JimengImageModel = "Image 5.0 Lite"
	JimengImage47         JimengImageModel = "Image 4.7"
	JimengImage46         JimengImageModel = "Image 4.6"
	JimengImage45         JimengImageModel = "Image 4.5"
	JimengImage41         JimengImageModel = "Image 4.1"
	JimengImage40         JimengImageModel = "Image 4.0"
	JimengImageNanoBanana JimengImageModel = "Nano Banana"
	JimengImage31         JimengImageModel = "Image 3.1"
	JimengImage30         JimengImageModel = "Image 3.0"
)

//缩放
type JimengAspectRatio string

const (
	JimengAspectAuto JimengAspectRatio = "auto"
	JimengAspect21x9 JimengAspectRatio = "21:9"
	JimengAspect16x9 JimengAspectRatio = "16:9"
	JimengAspect3x2  JimengAspectRatio = "3:2"
	JimengAspect4x3  JimengAspectRatio = "4:3"
	JimengAspect1x1  JimengAspectRatio = "1:1"
	JimengAspect3x4  JimengAspectRatio = "3:4"
	JimengAspect2x3  JimengAspectRatio = "2:3"
	JimengAspect9x16 JimengAspectRatio = "9:16"
)

//清晰度
type JimengImageResolution string

const (
	JimengImageResolution2K JimengImageResolution = "2k"
	JimengImageResolution4K JimengImageResolution = "4k"
)

type JimengImageOptions struct {
	Prompt string `json:"prompt"`
	//参考图
	ReferenceURLs []string `json:"reference_urls"`

	Model      JimengImageModel      `json:"model"`
	Ratio      JimengAspectRatio     `json:"ratio"`
	Resolution JimengImageResolution `json:"resolution"`

	Width  int `json:"width"`
	Height int `json:"height"`
	
	MentionElements []string `json:"mention_elements"`

	AutoSubmit bool `json:"auto_submit"`
}
