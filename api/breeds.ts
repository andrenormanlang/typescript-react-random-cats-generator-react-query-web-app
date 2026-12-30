// The Cat API only lists its breeds to requests with a key. The key stays on the server,
// and Vercel keeps the answer for a day, so visitors hardly use up the free requests.

type Breed = Record<'id' | 'name' | 'description' | 'temperament' | 'origin' | 'reference_image_id', string>

const json = (body: unknown, status = 200, headers = {}) =>
	new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } })

export async function GET() {
	const key = process.env.CAT_API_KEY
	if (!key) return json({ message: 'The key for The Cat API is missing.' }, 500)

	const response = await fetch('https://api.thecatapi.com/v1/breeds', { headers: { 'x-api-key': key } })
	if (!response.ok) return json({ message: `The Cat API answered ${response.status}.` }, 502)

	const breeds = ((await response.json()) as Breed[])
		.filter((breed) => breed.reference_image_id)
		.map(({ id, name, description, temperament, origin, reference_image_id }) => ({ id, name, description, temperament, origin, reference_image_id }))

	return json(breeds, 200, { 'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800' })
}
