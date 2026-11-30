import '@testing-library/jest-dom/vitest'

// jsdom has no object URLs. These stand in for them so components that preview a picked file
// can render; a test that cares about the calls spies on them, which restoring mocks undoes.
URL.createObjectURL ??= () => 'blob:jsdom'
URL.revokeObjectURL ??= () => {}
