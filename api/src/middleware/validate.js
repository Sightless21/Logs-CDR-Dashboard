// const validate = (schema, type = "body") => {
//   return (req, res, next) => {
//     try {
//       const data = req[type]

//       console.log("VALIDATING:", data)

//       const result = schema.parse(data)

//       req[type] = result

//       next()
//     } catch (err) {
//       return res.status(400).json({
//         message: "Validation error",
//         errors: err.errors,
//       })
//     }
//   }
// }

const validate = (schema, type = "body") => {
  return (req, res, next) => {
    try {
      const data = req[type] || {}

      const result = schema.safeParse(data)

      if (!result.success) {
        return res.status(400).json({
          message: "Validation error",
          errors: result.error.issues,
        })
      }

      req.validatedQuery = result.data

      next()
    } catch (err) {
      console.log(err)
      return res.status(500).json({ message: "Internal error" })
    }
  }
}

export default validate