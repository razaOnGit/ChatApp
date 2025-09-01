import { useCallback, useRef } from 'react'

export const useSoundEffects = () => {
  const audioContextRef = useRef(null)

  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return audioContextRef.current
  }, [])

  const playTone = useCallback((frequency, duration, type = 'sine') => {
    try {
      const audioContext = initAudioContext()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime)
      oscillator.type = type

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + duration)
    } catch (error) {
      console.warn('Audio playback failed:', error)
    }
  }, [initAudioContext])

  const playMessageSent = useCallback(() => {
    playTone(800, 0.1)
  }, [playTone])

  const playMessageReceived = useCallback(() => {
    playTone(600, 0.15)
    setTimeout(() => playTone(800, 0.1), 100)
  }, [playTone])

  const playNotification = useCallback(() => {
    playTone(1000, 0.1)
    setTimeout(() => playTone(800, 0.1), 150)
    setTimeout(() => playTone(1200, 0.1), 300)
  }, [playTone])

  const playTyping = useCallback(() => {
    playTone(400, 0.05, 'square')
  }, [playTone])

  return {
    playMessageSent,
    playMessageReceived,
    playNotification,
    playTyping
  }
}