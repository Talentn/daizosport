class JwtService
  EXPIRATION_TIME = 24.hours

  def self.encode(payload)
    payload = payload.merge({ exp: EXPIRATION_TIME.from_now.to_i })
    JWT.encode(payload, secret, 'HS256')
  end

  def self.decode(token)
    decoded = JWT.decode(token, secret, true, algorithm: 'HS256')
    decoded.first
  rescue JWT::DecodeError
    nil
  end

  def self.secret
    Rails.application.secret_key_base || ENV.fetch('SECRET_KEY_BASE', 'fallback_secret')
  end
end
