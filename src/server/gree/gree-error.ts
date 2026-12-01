export type GreeErrorKind = 'timeout' | 'network' | 'protocol' | 'rejected'

export class GreeError extends Error {
  readonly kind: GreeErrorKind

  constructor(kind: GreeErrorKind, message: string) {
    super(message)
    this.kind = kind
  }
}
