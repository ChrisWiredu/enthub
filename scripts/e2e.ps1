$ErrorActionPreference = 'Stop'

$base = 'http://localhost:4000'
$u = Get-Random
$email = "user$u@st.knust.edu.gh"
$uname = "user$u"

# Register
$registerBody = @{ email = $email; username = $uname; password = 'Passw0rd!' } | ConvertTo-Json
$r = Invoke-RestMethod -Method Post -Uri "$base/auth/register" -ContentType 'application/json' -Body $registerBody -SessionVariable s
$token = $r.accessToken
$h = @{ Authorization = "Bearer $token" }

# Create business
$bizBody = @{ name = 'Test Biz'; location = 'Unity Hall'; description = 'Demo' } | ConvertTo-Json
$biz = Invoke-RestMethod -Method Post -Uri "$base/businesses" -Headers $h -ContentType 'application/json' -Body $bizBody

# Add product
$prodBody = @{ name = 'Kebab'; price = 10.5; description = 'Yummy' } | ConvertTo-Json
$prod = Invoke-RestMethod -Method Post -Uri "$base/businesses/$($biz.business.id)/products" -Headers $h -ContentType 'application/json' -Body $prodBody

# List products
$market = Invoke-RestMethod -Method Get -Uri "$base/products"

"$($r.user.username) | $($biz.business.name) | $($prod.product.name) | products: $($market.products.Count)"


