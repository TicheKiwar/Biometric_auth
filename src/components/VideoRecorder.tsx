import React, { useState, useRef, useEffect } from 'react'
import { Button, Card, Progress, Space, Typography, Alert } from 'antd'
import { 
  VideoCameraOutlined, 
  CloseCircleOutlined, 
  CheckCircleOutlined,
  ClockCircleOutlined 
} from '@ant-design/icons'

const { Text, Paragraph } = Typography

interface VideoRecorderProps {
  duration: number // Duration in seconds (10 for login, 60 for training max)
  minDuration?: number // Minimum duration before allowing manual stop (default: duration)
  countdownSeconds?: number // Countdown before recording (default: 3)
  allowManualStop?: boolean // Allow manual stop after minDuration (default: false)
  onRecordingComplete: (blob: Blob) => void
  onCancel?: () => void
}

const VideoRecorder: React.FC<VideoRecorderProps> = ({
  duration,
  minDuration,
  countdownSeconds = 3,
  allowManualStop = false,
  onRecordingComplete,
  onCancel
}) => {
  const actualMinDuration = minDuration || duration
  const [state, setState] = useState<'idle' | 'countdown' | 'recording' | 'processing'>('idle')
  const [countdown, setCountdown] = useState(countdownSeconds)
  const [recordingTime, setRecordingTime] = useState(0)
  const [error, setError] = useState<string | null>(null)
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordingIntervalRef = useRef<number | null>(null)

  // Start camera
  const startCamera = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 }, 
        audio: true 
      })
      streamRef.current = stream
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err: any) {
      setError(`Error al acceder a la cámara: ${err.message}`)
      console.error('Camera error:', err)
    }
  }

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  // Start countdown
  const startCountdown = () => {
    setState('countdown')
    setCountdown(countdownSeconds)
  }

  // Countdown effect
  useEffect(() => {
    if (state === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else if (state === 'countdown' && countdown === 0) {
      startRecording()
    }
  }, [state, countdown])

  // Start recording
  const startRecording = () => {
    if (!streamRef.current) return

    chunksRef.current = []
    setRecordingTime(0)
    setState('recording')

    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp8,opus'
    })

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data)
      }
    }

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      setState('processing')
      stopCamera()
      onRecordingComplete(blob)
    }

    mediaRecorderRef.current = mediaRecorder
    mediaRecorder.start(100) // Collect data every 100ms

    // Progress tracker
    recordingIntervalRef.current = setInterval(() => {
      setRecordingTime(prev => {
        const newTime = prev + 0.1
        if (newTime >= duration) {
          stopRecording()
          return duration
        }
        return newTime
      })
    }, 100)
  }

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current)
      recordingIntervalRef.current = null
    }
  }

  // Cancel recording
  const handleCancel = () => {
    stopRecording()
    stopCamera()
    setState('idle')
    setRecordingTime(0)
    setCountdown(countdownSeconds)
    if (onCancel) onCancel()
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopRecording()
      stopCamera()
    }
  }, [])

  // Progress percentage
  const progressPercentage = (recordingTime / duration) * 100
  const canStopManually = allowManualStop && recordingTime >= actualMinDuration

  // Manual stop handler
  const handleManualStop = () => {
    if (canStopManually) {
      stopRecording()
    }
  }

  return (
    <Card style={{ maxWidth: '700px', margin: '0 auto' }}>
      {error && (
        <Alert
          message="Error de Cámara"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: '16px' }}
        />
      )}

      {/* Video preview */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: '100%',
          height: 'auto',
          borderRadius: '8px',
          backgroundColor: '#000',
          display: state === 'idle' || state === 'processing' ? 'none' : 'block',
          marginBottom: '16px'
        }}
      />

      {/* Countdown overlay */}
      {state === 'countdown' && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '120px',
          fontWeight: 'bold',
          color: '#fff',
          textShadow: '0 0 20px rgba(0,0,0,0.8)',
          zIndex: 10
        }}>
          {countdown}
        </div>
      )}

      {/* Recording status */}
      {state === 'recording' && (
        <Space direction="vertical" style={{ width: '100%', marginBottom: '16px' }}>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Text type="danger" strong>
              <ClockCircleOutlined /> Grabando...
            </Text>
            <Text>{recordingTime.toFixed(1)}s / {duration}s</Text>
          </Space>
          
          <Progress 
            percent={progressPercentage} 
            status="active" 
            strokeColor={canStopManually ? "#52c41a" : "#ff4d4f"}
            showInfo={false}
          />

          {allowManualStop && (
            <Text type="secondary" style={{ fontSize: '12px', textAlign: 'center', display: 'block' }}>
              {recordingTime < actualMinDuration 
                ? `Mínimo ${actualMinDuration}s - Faltan ${(actualMinDuration - recordingTime).toFixed(1)}s` 
                : `✓ Puedes detener la grabación o continuar hasta ${duration}s`
              }
            </Text>
          )}
        </Space>
      )}

      {/* Processing status */}
      {state === 'processing' && (
        <Alert
          message="Video grabado correctamente"
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
          style={{ marginBottom: '16px' }}
        />
      )}

      {/* Controls */}
      <Space>
        {state === 'idle' && (
          <>
            <Button
              type="primary"
              icon={<VideoCameraOutlined />}
              size="large"
              onClick={() => {
                startCamera().then(() => startCountdown())
              }}
            >
              Iniciar Grabación
            </Button>
            {onCancel && (
              <Button
                size="large"
                onClick={onCancel}
              >
                Cancelar
              </Button>
            )}
          </>
        )}

        {state === 'countdown' && (
          <Button
            danger
            icon={<CloseCircleOutlined />}
            size="large"
            onClick={handleCancel}
          >
            Cancelar
          </Button>
        )}

        {state === 'recording' && (
          <Space>
            {allowManualStop && (
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                size="large"
                onClick={handleManualStop}
                disabled={!canStopManually}
              >
                {canStopManually ? 'Detener y Enviar' : `Espera ${(actualMinDuration - recordingTime).toFixed(0)}s más`}
              </Button>
            )}
            <Button
              danger
              icon={<CloseCircleOutlined />}
              size="large"
              onClick={handleCancel}
            >
              Cancelar
            </Button>
          </Space>
        )}
      </Space>

      {/* Instructions */}
      {state === 'idle' && (
        <Card 
          type="inner" 
          style={{ marginTop: '16px', backgroundColor: '#f0f2f5' }}
        >
          <Space direction="vertical" size="small">
            <Paragraph style={{ margin: 0 }}>
              Al iniciar, habrá un conteo regresivo de {countdownSeconds} segundos.
            </Paragraph>
            <Paragraph style={{ margin: 0 }}>
              {allowManualStop 
                ? `La grabación durará mínimo ${actualMinDuration}s. Puedes detenerla manualmente hasta ${duration}s.`
                : `Se grabará automáticamente durante ${duration} segundos.`
              }
            </Paragraph>
            <Paragraph strong style={{ margin: 0 }}>
              {duration === 10 
                ? 'Mira a la cámara y habla para capturar tu rostro y voz.' 
                : 'Mira a la cámara, mueve tu cabeza suavemente y lee el texto proporcionado.'}
            </Paragraph>
          </Space>
        </Card>
      )}
    </Card>
  )
}

export default VideoRecorder
