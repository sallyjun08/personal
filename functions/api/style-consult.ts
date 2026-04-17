interface Env {
  OPENAI_API_KEY: string
}

interface RequestBody {
  photo: string | null
  height: string
  weight: string
}

interface OpenAIResponse {
  choices: { message: { content: string } }[]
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

  const content: unknown[] = [
    {
      type: 'text',
      text: `당신은 10년 경력의 전문 패션 스타일리스트입니다. 아래 정보를 바탕으로 개인 맞춤 스타일 컨설팅 보고서를 한국어로 작성해주세요.

신체 정보:
- 키: ${height}cm
- 몸무게: ${weight}kg

다음 항목을 포함해 보고서를 작성해주세요:

## 체형 분석
(BMI 및 사진을 바탕으로 체형 유형 설명)

## 추천 스타일
- 상의:
- 하의:
- 아우터:
- 신발:

## 피해야 할 스타일
(체형에 맞지 않는 스타일 설명)

## 추천 컬러 팔레트
(어울리는 색상 3~5가지와 이유)

## 종합 스타일링 조언
(계절별 또는 상황별 코디 팁)`,
    },
  ]

  if (photo) {
    content.push({
      type: 'image_url',
      image_url: { url: photo, detail: 'low' },
    })
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${context.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{ role: 'user', content }],
      max_tokens: 1500,
    }),
  })

  if (!response.ok) {
    const err = await response.json() as OpenAIResponse
    return new Response(JSON.stringify({ error: err.error?.message ?? 'OpenAI 오류' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    })
  }

  const data = await response.json() as OpenAIResponse
  const report = data.choices[0].message.content

  return new Response(JSON.stringify({ report }), {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
