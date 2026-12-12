export const mockSettings = {
  latencyMs: 800,
  failMode: 'none',
}

export const setFailMode = (mode) => {
  mockSettings.failMode = mode
}

export const setLatencyMs = (milliseconds) => {
  mockSettings.latencyMs = milliseconds
}
