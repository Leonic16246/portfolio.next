import config from '@payload-config'
import { getPayload } from 'payload'

/** Payload's local API. It runs in-process, so reads go straight to the database with no HTTP hop. */
export function getPayloadClient() {
  return getPayload({ config })
}
