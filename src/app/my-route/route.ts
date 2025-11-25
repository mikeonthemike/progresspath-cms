import { getPayloadInstance } from '@/utils/payloadInstance'

export const GET = async (request: Request) => {
  // Use singleton pattern to prevent connection pool exhaustion
  const payload = await getPayloadInstance()

  return Response.json({
    message: 'This is an example of a custom route.',
  })
}
