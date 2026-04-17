interface Env {
  OPENAI_API_KEY: string
}

interface RequestBody {
  photo: string | null
  height: string
  weight: string
}

interface OutputItem {
  role?: string
  type?: string
  content?: { type: string; text: string }[]
}

interface OpenAIResponsesResult {
  output: OutputItem[]
  error?: { message: string }
}

export const onRequestOptions: PagesFunction = async () => {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { photo, height, weight }: RequestBody = await context.request.json()

  const userContent: unknown[] = [
    {
      type: 'input_text',
      text: `키 ${height}cm, 몸무게 ${weight}kg`,
    },
  ]

  if (photo) {
    userContent.push({
      type: 'input_image',
      image_url: photo,
    })
  }

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${context.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      input: [
        {
          role: 'developer',
          content: [
            {
              type: 'input_text',
              text: '당신은 전문 퍼스널 스타일리스트입니다. 사용자의 사진과 신체 정보를 분석하여 맞춤형 스타일 컨설팅 보고서를 한국어로 작성해주세요. 보고서에는 다음 내용을 포함해주세요.\n\n## 체형 분석\n## 퍼스널 컬러 추천\n## 어울리는 스타일 및 패션 아이템 추천\n## 피해야 할 스타일\n## 코디 팁\n\n친절하고 전문적인 톤으로 작성해주세요.',
            },
          ],
        },
        {
          role: 'user',
          content: userContent,
        },
      ],
      reasoning: {
        effort: 'medium',
        summary: 'auto',
      },
      text: {
        format: { type: 'text' },
        verbosity: 'medium',
      },
      store: true,
    }),
  })

  if (!response.ok) {
    const err = await response.json() as OpenAIResponsesResult
    return new Response(JSON.stringify({ error: err.error?.message ?? 'OpenAI 오류' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    })
  }

  const data = await response.json() as OpenAIResponsesResult
  const assistantItem = data.output.find(item => item.role === 'assistant')
  const report = assistantItem?.content?.find(c => c.type === 'output_text')?.text ?? ''

  return new Response(JSON.stringify({ report }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
