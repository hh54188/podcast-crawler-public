const {fetchImageAndConvert2Base64} = require('./fetch-program-cover-thumbnail')

async function main() {
    await fetchImageAndConvert2Base64(
        '2a5f300c-0881-4b72-82a6-d72f535fa409', 
        'https://bts-image.xyzcdn.net/aHR0cHM6Ly9pbWFnZS54eXpjZG4ubmV0L0ZnNmpQa1pkQ1dqOVkyc2l4U0tQNGRjN2EtS04=@thumbnail'
    )
}

main()