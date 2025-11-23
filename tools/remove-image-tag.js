function main() {
    const str = 'BEFORE <img src=\\"https://bts-image.xyzcdn.net/aHR0cHM6ZGF0YTppbWFnZS9wbmc7YmFzZTY0LGlWQk9SdzBLR2dvQUFBQU5TVWhFVWdBQUFsMEFBQUpiQ0FZQUFBRGUyeUUyQUFBQUFYTlNSMElBcnM0YzZRQUFBRVJsV0VsbVRVMEFLZ0FBQUFnQUFZZHBBQVFBQUFBQkFBQUFHZ0FBQUFBQUE2QUJBQU1BQUFBQkFBRUFBS0FDQUFRQUFBQUJBQUFDWGFBREFBUUFBQUFCQUFBQ1d3QUFBQUFja2hURUFBQkFBRWxFUVZSNEFleTkrYmNsUjNYdm1WVzNKazFvUkVoQ2dHMG1nekJ0VnZPTW45OFB0dGV5bC8vbDd1ZHUvOEt5M2ZiakdXRXpHZ05Hd2lBaGtOQll3NjJodjU5dnhEZlBQbkh6bkh2dVVMZEtVRkdWTjZZZGU0b2RFVHNqSS9P\\"> AFTER'

    const regex = /<img src=\\"(.*?)\\">/g
    const resultWithoutImageTag = str.replace(regex, '')
    const result = resultWithoutImageTag.slice(0, 65530)
    console.log(result)
}

main()