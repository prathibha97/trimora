// Package storage contains private original/result object storage.
// TODO(P03): Start with filesystem storage behind the operations the service uses.
// Use server-generated object keys, bounded streaming, atomic writes, and path containment.
// TODO(P06): Implement idempotent deletion, orphan cleanup, and partial-upload cleanup.
// TODO(P07): Add a private object-store adapter when API/worker processes stop sharing a volume.
// Do not treat a local disk path or an opaque object key as a public download URL.
package storage
