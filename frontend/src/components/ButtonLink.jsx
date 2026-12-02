// A link styled as one of the app's buttons. `primary` is the solid black one.
import { Link } from 'react-router'

import { buttonClass } from './buttonClass.js'

export default function ButtonLink({ to, primary = false, children }) {
  return (
    <Link to={to} className={buttonClass(primary)}>
      {children}
    </Link>
  )
}
