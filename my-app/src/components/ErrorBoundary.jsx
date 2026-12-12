import { Component } from 'react'
import PropTypes from 'prop-types'
import { clearTrip } from '../services/storage'
import { buttonClass } from '../utils/helpers'

export default class ErrorBoundary extends Component {

    static propTypes = {

        children: PropTypes.node.isRequired

    }

  state = { error: null }

  static getDerivedStateFromError(error) {

    return { error }

  }

  handleRetry = () => this.setState({ error: null })

  handleReset = () => {

    clearTrip()
    window.location.reload()

  }

  render() {

    const { error } = this.state
    if (error === null) return this.props.children

    return (
      <div
        role="alert"
        className="rounded-lg border border-red-700 bg-red-50 p-4 text-red-900 dark:border-red-300 dark:bg-red-950 dark:text-red-100">
        <h2 className="text-lg font-semibold">Something went wrong</h2>
        <p className="mt-1">{error.message}</p>
        <div className="mt-3 flex gap-2">
          <button type="button" className={buttonClass} onClick={this.handleRetry}>
            Try again
          </button>
          <button type="button" className={buttonClass} onClick={this.handleReset}>
            Reset saved data and reload
          </button>
        </div>
      </div>
    )

  }
}