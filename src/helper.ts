type Response<T> = [null, T] | [Error, null]

export const tryCatch = async <T>(cb: Promise<T>): Promise<Response<T>> => {
  try {
    const clb = await cb
    return [null, clb]
  } catch (error) {
    return [error instanceof Error ? error : new Error(String(error)), null]
  }
}