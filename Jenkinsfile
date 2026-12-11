// ELCOT Playwright automation - Jenkins declarative pipeline.
//
// Secrets are read from Jenkins credentials (Manage Jenkins > Credentials), never from the repo:
//   elcot-app-username  - "Secret text" credential, the application login username
//   elcot-app-password  - "Secret text" credential, the application login password
//
// They are injected as environment variables for the test stage only. No .env file is written
// on the agent. Playwright's dotenv loader does not override variables that are already set.

// Run a shell command on Linux agents (sh) or Windows agents (bat).
def run(String cmd) {
    if (isUnix()) {
        sh cmd
    } else {
        bat cmd
    }
}

pipeline {
    agent any

    parameters {
        choice(name: 'TARGET', choices: ['testing', 'live'], description: 'Environment to run the tests against')
        string(name: 'TEST_PATH', defaultValue: '', description: 'Optional spec or folder, e.g. tests/specs/login. Leave empty to run everything.')
    }

    options {
        timestamps()
        timeout(time: 60, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()
    }

    environment {
        TARGET       = "${params.TARGET}"
        TESTING_URL  = 'http://192.168.11.29:5175'
        LIVE_URL     = 'http://192.168.11.29:5175'   // TODO: replace with the live URL
        LOGIN_URL    = '/login'
        HEADLESS     = 'true'   // no browser window on the agent
        CI           = 'true'   // enables retries (2), one worker, and forbidOnly
    }

    stages {
        stage('Install') {
            steps {
                run('npm ci --no-audit --no-fund')
            }
        }

        stage('Browsers') {
            steps {
                run('npx playwright install --with-deps chromium')
            }
        }

        stage('Test') {
            steps {
                withCredentials([
                    string(credentialsId: 'elcot-app-username', variable: 'APP_USERNAME'),
                    string(credentialsId: 'elcot-app-password', variable: 'APP_PASSWORD')
                ]) {
                    script {
                        // Keep only path-safe characters so the parameter cannot inject shell syntax
                        def testPath = (params.TEST_PATH ?: '').replaceAll(/[^A-Za-z0-9_\/.\-]/, '')
                        run("npx playwright test ${testPath}".trim())
                    }
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'playwright-report/**,custom-report/**', allowEmptyArchive: true
        }
    }
}
