pipeline {
  agent any

  environment {
    CLAUDE_API_KEY = credentials('claude-api-key')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Backend Setup') {
      steps {
        dir('backend') {
          sh 'bundle install --jobs=4 --retry=3'
        }
      }
    }

    stage('Backend Security & Lint') {
      steps {
        dir('backend') {
          sh 'bin/brakeman --no-pager'
          sh 'bin/bundler-audit'
          sh 'bin/rubocop -f progress'
        }
      }
    }

    stage('Backend Test') {
      steps {
        dir('backend') {
          sh 'bundle exec rails db:test:prepare'
          sh 'bundle exec rails test'
        }
      }
    }

    stage('Frontend Build') {
      steps {
        dir('frontend') {
          sh 'npm ci'
          sh 'npm run build'
        }
      }
    }

    stage('Docker Build') {
      steps {
        sh 'docker build -t incident-analyzer-backend backend'
        sh 'docker build -t incident-analyzer-frontend frontend'
      }
    }

    stage('Deploy to Kubernetes') {
      steps {
        sh 'kubectl apply -f k8s/'
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'frontend/dist/**', fingerprint: true
    }
    failure {
      mail to: 'dev-team@example.com', subject: 'Jenkins: Build Failed', body: "Jenkins build ${env.BUILD_NUMBER} failed."
    }
  }
}
