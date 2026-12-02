// Renderers for the pages the Flask app served from app/templates.

export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export type Flash = [string, string];

const staticUrl = (filename: string) => `/static/${filename}`;

export interface BaseArgs {
  title: string;
  endpoint: string;
  loggedIn: boolean;
  flashes: Flash[];
  content: string;
}

function base(args: BaseArgs): string {
  const active = (endpoint: string) =>
    args.endpoint === endpoint ? 'active' : '';
  const flashedMessages = args.flashes.length
    ? `<div>${args.flashes
        .map(
          ([category, message]) =>
            `<div class="alert alert-${esc(category)} alert-dismissiable fade show" role="alert">${esc(message)}</div>`,
        )
        .join('\n')}</div>`
    : '';
  const authButtons = args.loggedIn
    ? `<a class="btn-getstarted" href="/logout">Logout</a>
					<a class="btn-getstarted" href="/profile">Profile</a>`
    : `<a class="btn-getstarted" href="/login">Log In</a>
					<a class="btn-getstarted" href="/register">Register</a>`;
  return `<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<meta content="width=device-width, initial-scale=1.0" name="viewport" />
		<title>${esc(args.title)}</title>
		<meta name="description" content="" />
		<meta name="keywords" content="" />
		<link href="${staticUrl('img/apple-touch-icon.png')}" rel="apple-touch-icon" />
		<link href="${staticUrl('img/favicon.png')}" rel="apple-touch-icon" />

		<!-- Fonts -->
		<link href="https://fonts.googleapis.com" rel="preconnect" />
		<link href="https://fonts.gstatic.com" rel="preconnect" crossorigin />
		<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
		<link
			href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100;0,300;0,400;0,500;0,700;0,900;1,100;1,300;1,400;1,500;1,700;1,900&family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Nunito:ital,wght@0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap"
			rel="stylesheet" />

		<!-- Vendor CSS Files -->
		<link href="${staticUrl('vendor/bootstrap/css/bootstrap.min.css')}" rel="stylesheet" />

		<link href="${staticUrl('vendor/bootstrap-icons/bootstrap-icons.css')}" rel="stylesheet" />

		<link href="${staticUrl('vendor/aos/aos.css')}" rel="stylesheet" />

		<link href="${staticUrl('vendor/glightbox/css/glightbox.min.css')}" rel="stylesheet" />

		<link href="${staticUrl('vendor/swiper/swiper-bundle.min.css')}" rel="stylesheet" />

		<!-- Main CSS File -->

		<link href="${staticUrl('css/main.css')}" rel="stylesheet" />
	</head>

	<body class="index-page">
		<header id="header" class="header d-flex align-items-center fixed-top">
			<div class="container-fluid container-xl position-relative d-flex align-items-center">
				<a href="#" class="logo d-flex align-items-center me-auto">
					<img src="${staticUrl('img/logo.png')}">
					<h1 class="sitename">SurvivalReveal</h1>
				</a>

				<nav id="navmenu" class="navmenu">
					<ul>
						<li><a href="/" class="${active('main.home')}">Home</a></li>
						<li><a href="/#about" class="${active('main.about')}">About</a></li>
						<li><a href="/#features" class="${active('main.features')}">History</a></li>
						<li><a href="/#contact" class="${active('main.contact')}">Contact</a></li>
						<li><a href="/input" class="${active('main.input_data')}">Input Form</a></li>
					</ul>
					<i class="mobile-nav-toggle d-xl-none bi bi-list"></i>
				</nav>

				${authButtons}
			</div>
		</header>
		<main>${flashedMessages}${args.content}</main>
		<footer id="footer" class="footer position-relative light-background">

			<div class="container copyright text-center mt-4">
				<p>
					© <span>Copyright</span>
					<strong class="px-1 sitename">SurvivalReveal</strong><span>All Rights Reserved</span>
				</p>
				<div class="credits">
					Designed by <a href="https://bootstrapmade.com/">BootstrapMade</a>
				</div>
			</div>
		</footer>

		<!-- Scroll Top -->
		<a href="#" id="scroll-top" class="scroll-top d-flex align-items-center justify-content-center"><i class="bi bi-arrow-up-short"></i></a>

		<!-- Preloader -->
		<div id="preloader"></div>

		<!-- Vendor JS Files -->
		<script src="${staticUrl('vendor/bootstrap/js/bootstrap.bundle.min.js')}"></script>
		<script src="${staticUrl('vendor/php-email-form/validate.js')}"></script>

		<script src="${staticUrl('vendor/aos/aos.js')}"></script>
		<script src="${staticUrl('vendor/glightbox/js/glightbox.min.js')}"></script>

		<script src="${staticUrl('vendor/swiper/swiper-bundle.min.js')}"></script>

		<!-- Main JS File -->
		<script src="${staticUrl('js/main.js')}"></script>
	</body>
</html>`;
}

export function homePage(args: Omit<BaseArgs, 'title' | 'content'>): string {
  const content = `<!-- Hero Section -->
<section id="hero" class="hero section">
	<div class="hero-bg">
		<img src="${staticUrl('img/hero-bg-light.webp')}" alt="" />
	</div>
	<div class="container text-center">
		<div class="d-flex flex-column justify-content-center align-items-center">
			<h1 data-aos="fade-up">Welcome to <span>SurvivalReveal</span></h1>
			<p data-aos="fade-up" data-aos-delay="100">
				If you were on the Titanic, would you be saved? <br />We will tell
				you.<br />
			</p>
			<div class="d-flex" data-aos="fade-up" data-aos-delay="200">
				<a href="#about" class="btn-get-started">Go Ahead</a>
			</div>
			<img src="${staticUrl('img/titanic.png')}" class="img-fluid hero-img" alt="" data-aos="zoom-out" data-aos-delay="300" />
		</div>
	</div>
</section>
<!-- /Hero Section -->
<!-- About Section -->
<section id="about" class="about section">
	<div class="container">
		<div class="row gy-4">
			<div class="col-lg-6 content" data-aos="fade-up" data-aos-delay="100">
				<p class="who-we-are">What is this website about?</p>
				<p class="fst-italic" style="text-align: justify">
					Welcome to the SurvivalReveal website! This platform uses machine
					learning to predict the likelihood of survival for passengers aboard
					the infamous Titanic. By analyzing historical data from the Titanic's
					passenger manifest, including variables such as age, gender, class,
					and more, we can provide predictions based on patterns observed in the
					dataset. Whether you're a data enthusiast or just curious about the
					science behind predictive modeling, this website offers a practical
					example of how machine learning algorithms, like logistic regression,
					can be applied to historical data for insightful results. Explore the
					model and see how factors influenced survival chances aboard one of
					history’s most famous ships!
				</p>
				<br />
				<a href="/input" class="read-more"><span>Try it!</span><i class="bi bi-arrow-right"></i></a>
			</div>

			<div class="col-lg-6 about-images" data-aos="fade-up" data-aos-delay="200">
				<div class="row gy-4">
					<div class="col-lg-12">
						<img src="${staticUrl('img/about1.jpg')}" class="img-fluid" alt="" />
					</div>
					<div class="col-lg-12">
						<img src="${staticUrl('img/about2.jpg')}" class="img-fluid" alt="" />
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
<!-- /About Section -->
<!-- Features Section -->
<section id="features" class="features section">
	<!-- Section Title -->
	<div class="container section-title" data-aos="fade-up">
		<h2>The Titanic: A Legend Born from Tragedy</h2>
		<p>
			Do you know the legendary story of the Titanic, the magnificent
			'unsinkable' ship that tragically met its fate on its maiden voyage?
		</p>
	</div>
	<!-- End Section Title -->

	<div class="container mb-2">
		<div class="row justify-content-between">
			<div class="col-lg-6 d-flex align-items-center">
				<ul class="nav nav-tabs" data-aos="fade-up" data-aos-delay="100">
					<li class="nav-item">
						<a class="nav-link active show" data-bs-toggle="tab" data-bs-target="#features-tab-1">
							<i class="fa-solid fa-ship"></i>

							<div>
								<h4 class="d-none d-lg-block">A Brief Overview</h4>
								<p style="text-align: justify">
									The Titanic was a British passenger liner, famously known for
									sinking during its maiden voyage. Built by the White Star
									Line, it was one of the largest and most luxurious ships ever
									constructed at the time. The Titanic was advertised as
									"unsinkable" due to its advanced safety features, including a
									double hull and 16 watertight compartments. On April 10, 1912,
									the Titanic set sail from Southampton, England, to New York
									City with over 2,200 passengers and crew on board. Among the
									passengers were some of the wealthiest people of the time, as
									well as immigrants seeking a new life in America.
								</p>
							</div>
						</a>
					</li>
				</ul>
			</div>

			<div class="col-lg-6">
				<div class="tab-content" data-aos="fade-up" data-aos-delay="200">
					<div class="tab-pane fade active show" id="features-tab-1">
						<img src="${staticUrl('img/titanic2.webp')}" alt="" class="img-fluid" />
					</div>
				</div>
			</div>
		</div>
	</div>
	<!-- part 2 -->
	<div class="container mb-2">
		<div class="row justify-content-between">
			<div class="col-lg-6">
				<div class="tab-content" data-aos="fade-up" data-aos-delay="200">
					<div class="tab-pane fade active show" id="features-tab-1">
						<img src="${staticUrl('img/Titanic_lifeboat.jpg')}" alt="" class="img-fluid" />
					</div>
					<!-- End Tab Content Item -->
				</div>
			</div>
			<div class="col-lg-6 d-flex align-items-center">
				<ul class="nav nav-tabs" data-aos="fade-up" data-aos-delay="100">
					<li class="nav-item">
						<a class="nav-link active show" data-bs-toggle="tab" data-bs-target="#features-tab-1">
							<i class="custom-icon icon-iceberg"></i>
							<div>
								<p style="text-align: justify">
									On the night of April 14, 1912, the Titanic struck an iceberg
									in the North Atlantic Ocean. The iceberg scraped along the
									ship's starboard side, causing five of its 16 watertight
									compartments to flood. The ship was not designed to stay
									afloat with more than four flooded compartments, and as a
									result, it began to sink. The Titanic had lifeboats for only
									about half of the people on board, a decision based on
									outdated maritime regulations. This led to a chaotic
									evacuation, with many lifeboats launched partially empty. Due
									to the freezing cold waters and lack of sufficient lifeboats,
									over 1,500 people died, making it one of the deadliest
									maritime disasters in history. Most of the deaths were caused
									by hypothermia in the frigid waters, rather than drowning.
								</p>
							</div>
						</a>
					</li>
				</ul>
			</div>
		</div>
	</div>
	<!-- part 3 -->
	<div class="container mb-2">
		<div class="row justify-content-between">
			<div class="col-lg-6 d-flex align-items-center">
				<ul class="nav nav-tabs" data-aos="fade-up" data-aos-delay="100">
					<li class="nav-item">
						<a class="nav-link active show" data-bs-toggle="tab" data-bs-target="#features-tab-1">
							<i class="custom-icon icon-sank"></i>
							<div>
								<p style="text-align: justify">
									The sinking of the Titanic became a symbol of human error,
									overconfidence in technology, and class disparity. It led to
									widespread public outrage and resulted in significant changes
									to maritime safety regulations, including the International
									Convention for the Safety of Life at Sea (SOLAS) in 1914,
									which mandated sufficient lifeboats and improved safety
									measures for ships. The wreck of the Titanic was discovered in
									1985 on the ocean floor, about 2.5 miles deep, providing
									further insight into the tragedy and reigniting public
									fascination with the ship's story.
								</p>
							</div>
						</a>
					</li>
				</ul>
			</div>

			<div class="col-lg-6">
				<div class="tab-content" data-aos="fade-up" data-aos-delay="200">
					<div class="tab-pane fade active show" id="features-tab-1">
						<img src="${staticUrl('img/titanic3.webp')}" alt="" class="img-fluid" />
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
<!-- /Features Section -->
<section id="contact" class="contact section">
	<!-- Section Title -->
	<div class="container section-title" data-aos="fade-up">
		<h2>Contact</h2>
		<p>Contact us through the following ways</p>
	</div>
	<!-- End Section Title -->

	<div class="container" data-aos="fade-up" data-aos-delay="100">
		<div class="row gy-4">
			<div class="col-lg-6">
				<div class="info-item d-flex flex-column justify-content-center align-items-center" data-aos="fade-up" data-aos-delay="200">
					<i class="bi bi-geo-alt"></i>
					<h3>Address</h3>
					<p>A108 Adam Street, New York, NY 535022</p>
				</div>
			</div>
			<!-- End Info Item -->

			<div class="col-lg-3 col-md-6">
				<div class="info-item d-flex flex-column justify-content-center align-items-center" data-aos="fade-up" data-aos-delay="300">
					<i class="bi bi-telephone"></i>
					<h3>Call Us</h3>
					<p>info@filoger.com</p>
				</div>
			</div>
			<!-- End Info Item -->

			<div class="col-lg-3 col-md-6">
				<div class="info-item d-flex flex-column justify-content-center align-items-center" data-aos="fade-up" data-aos-delay="400">
					<i class="bi bi-envelope"></i>
					<h3>Email Us</h3>
					<p>info@filoger.com</p>
				</div>
			</div>
			<!-- End Info Item -->
		</div>
	</div>
</section>
<!-- /Contact Section -->`;
  return base({ ...args, title: 'SurvivalReveal', content });
}

export interface FieldArgs {
  value?: string;
  errors: string[];
}

function errorSpans(errors: string[]): string {
  if (!errors.length) return '';
  return errors
    .map((e) => `<span style="color: red;">[${esc(e)}]</span><br>`)
    .join('\n\t\t\t\t\t\t\t');
}

export function registerPage(
  args: Omit<BaseArgs, 'title' | 'content'> & { form: { username: FieldArgs; email: FieldArgs; password: FieldArgs; confirmPassword: FieldArgs } },
): string {
  const { form } = args;
  const content = `<section id="login" class="hero login section">
	<!-- Section Title -->
	<div class="login-bg">
		<img src="${staticUrl('img/login_bg.jpg')}" alt="" />
	</div>
	<div class="container " data-aos="fade-up">
		<div class="row d-flex flex-column align-items-end p-3">
			${'' /* flashes render above, like get_flashed_messages did */}
			<div class="col-lg-6 section-title text-center">
				<h2>Sign Up</h2>
			</div>

			<div class="col-lg-6">
				<form action="/register" method="post" novalidate>

					<div class="form-group">
						<label for="username">Username</label>
						<input class="form-control" id="username" name="username" value="${esc(form.username.value ?? '')}">
						${errorSpans(form.username.errors)}
					</div>
					<div class="form-group">
						<label for="email">Email</label>
						<input class="form-control" id="email" name="email" value="${esc(form.email.value ?? '')}">
						${errorSpans(form.email.errors)}
					</div>

					<div class="form-group">
						<label for="password">Password</label>
						<input type="password" class="form-control" id="password" name="password">
						${errorSpans(form.password.errors)}
					</div>

					<div class="form-group">
						<label for="confirm_password">Confirm Password</label>
						<input type="password" class="form-control" id="confirm_password" name="confirm_password">
						${errorSpans(form.confirmPassword.errors)}
					</div>


					<div class="d-flex justify-content-center p-3">
						<button type="submit" class="submit-btn">Register</button>
					</div>
					<div class="text-center">
						<p>Already have an account? <a href="/login">Sign In here</a></p>
					</div>
				</form>
			</div>
		</div>
	</div>

</section>
<!-- /Starter Section Section -->`;
  return base({ ...args, title: 'Sign Up', content });
}

export function loginPage(
  args: Omit<BaseArgs, 'title' | 'content'> & { form: { username: FieldArgs; password: FieldArgs } },
): string {
  const { form } = args;
  const content = `<section id="login" class="hero login section">
	<!-- Section Title -->
	<div class="login-bg">
		<img src="${staticUrl('img/login_bg.jpg')}" alt="" />
	</div>
	<div class="container " data-aos="fade-up">
		<div class="row d-flex flex-column align-items-end p-3">
			<div class="col-lg-6 section-title text-center">
				<h2>Sign In</h2>
			</div>

			<div class="col-lg-6">
				<form action="/login" method="post" novalidate>
					<div class="form-group">
						<label for="username">Username</label>
						<input class="form-control" id="username" name="username" value="${esc(form.username.value ?? '')}">
						${errorSpans(form.username.errors)}
					</div>
					<div class="form-group">
						<label for="password">Password</label>
						<input type="password" class="form-control" id="password" name="password">
						${errorSpans(form.password.errors)}
					</div>

					<div class="d-flex justify-content-center p-3">
						<button type="submit" class="submit-btn">Login</button>
					</div>
					<div class="text-center">
						<p>Don't have an account? <a href="/register">Sign up here</a></p>
					</div>
				</form>
			</div>
		</div>
	</div>

</section>
<!-- /Starter Section Section -->`;
  return base({ ...args, title: 'Sign In', content });
}

export function inputPage(args: Omit<BaseArgs, 'title' | 'content'>): string {
  const content = `<section id="login" class="hero login section">
	<!-- Section Title -->
	<div class="login-bg">
		<img src="${staticUrl('img/input.jpg')}" alt="" />
	</div>
	<div class="container" data-aos="fade-up">
		<div class="row d-flex justify-content-center align-items-start">
			<h2 class="section-title">Enter your Data</h2>

			<div class="col-lg-3">
				<form method="POST">
					<div class="mb-3">
						<div class="mb-3">
							<label for="pclass" class="form-label">Sex</label>
							<select class="form-control" id="pclass" name="sex">
								<option class="text-muted" disabled selected>choose sex</option> <!-- Placeholder -->
								<option value='male'>Male</option>
								<option value='female'>Female</option>
							</select>
						</div>
					</div>
					<div class="mb-3">
						<label for="feature2" class="form-label">Age</label>
						<input type="text" class="form-control" id="age" name="age" placeholder="Enter age" />
                    </div>
                </div>
                <div class="col-lg-3">

                    <div class="mb-3">
						<label for="pclass" class="form-label">Ticket class</label>
						<select class="form-control" id="pclass" name="pclass">
							<option class="text-muted" disabled selected>Ticket class</option> <!-- Placeholder -->
							<option value=1>First Class</option>
							<option value=2>Second Class</option>
							<option value=3>Third Class</option>
						</select>
					</div>


					<div class="mb-3">
						<label for="embarked" class="form-label">Port of Embarkation</label>
						<select class="form-control" id="embarked" name="embarked">
							<option value="" class="text-muted" disabled selected>Port of Embarkation</option> <!-- Placeholder -->
							<option value="C">Cherbourg</option>
							<option value="Q">Queenstown</option>
							<option value="S">Southampton</option>
						</select>
					</div>

                </div>
					<div class="d-flex justify-content-center p-3">
						<button type="submit" class="submit-btn">
							Predict
						</button>
					</div>
					<div class="text-center">
						<p>
							Do you want to see previous predictions?
							<a href="/history">See your history</a>
						</p>
					</div>
				</form>
			</div>
		</div>
	</div>
</section>
<!-- /Starter Section Section -->`;
  return base({ ...args, title: 'Input', content });
}

export function resultPage(
  args: Omit<BaseArgs, 'title' | 'content'> & { predictedClass: number },
): string {
  const p = args.predictedClass;
  const verdict =
    p === 0 ? 'Not Survived' : p === 1 ? 'Survived' : 'Unknown';
  const explanation =
    p === 1
      ? `According to our data and prediction, you would have survived the Titanic disaster.`
      : p === 0
        ? `According to our data and prediction, you wouldn't have survived the Titanic disaster.`
        : `We encountered an error while predicting your survival status. Please try again later.`;
  const content = `<section id="login" class="hero result section">
	<!-- Section Title -->
	<div class="login-bg">
		<img src="${staticUrl('img/input.jpg')}" alt="" />
	</div>
	<div class="container" data-aos="fade-up">
		<div class="row d-flex justify-content-center align-items-start">
			<div class="col-lg-6">
				<h4 class="section-title text-center">Predicted result</h4>
				<p class="text-center">
					The predicted result is:
					<strong>${verdict}</strong>
				</p>
				<!-- add explanation with jinja-->
				<p class="text-center">
					${explanation}
				</p>
				<div class="text-center">
					<a href="/input" class="btn-get-started">Predict Again</a>
				</div>
			</div>
		</div>
	</div>
</section>
<!-- /Starter Section Section -->`;
  return base({ ...args, title: 'Result', content });
}

export interface HistoryPrediction {
  sex: string;
  age: number;
  pclass: number;
  embarked: string;
  predictionResult: string;
}

export function historyPage(
  args: Omit<BaseArgs, 'title' | 'content'> & { predictions: HistoryPrediction[] },
): string {
  const rows = args.predictions
    .map(
      (p, i) => `<tr>
							<td>${i + 1}</td>
							<td>${esc(p.sex)}</td>
							<td>${esc(String(p.age))}</td>
							<td>${esc(String(p.pclass))}</td>
							<td>${esc(p.embarked)}</td>
							<td>${esc(p.predictionResult)}</td>


						</tr>`,
    )
    .join('\n\t\t\t\t\t');
  const content = `<section id="login" class="hero result section">
    <!-- Section Title -->
    <div class="login-bg">
        <img src="${staticUrl('img/input.jpg')}" alt="" />
    </div>
    <div class="container" data-aos="fade-up">
        <div class="row d-flex justify-content-center align-items-start">
            <div class="col-lg-6">
                <h4 class="section-title text-center">Prediction History</h4>
                <p class="text-center">Your prediction history is:</p>

                <!-- Table for Prediction Results -->
                <table class="table table-striped text-center">
                    <thead>
                        <tr>
                            <th>Prediction #</th>
                            <th>Sex</th>
                            <th>Age</th>
                            <th>Ticket class</th>
                            <th>Port of Embarkation</th>
                            <th>Prediction</th>							
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>

                <!-- Explanation -->
                <p class="text-center mt-3">
                    Here is a summary of your recent predictions based on the input data provided.
                </p>

                <!-- Predict More Button -->
                <div class="text-center">
                    <a href="/input" class="btn-get-started">Predict more</a>
                </div>
            </div>
        </div>
    </div>
</section>`;
  return base({ ...args, title: 'History', content });
}

export function profilePage(
  args: Omit<BaseArgs, 'title' | 'content'> & { user: { username: string; email: string } },
): string {
  const content = `<section id="login" class="hero result section">
    <!-- Section Title -->
    <div class="login-bg">
        <img src="${staticUrl('img/input.jpg')}" alt="" />
    </div>
    <div class="container" data-aos="fade-up">
        <div class="row d-flex justify-content-center align-items-start">
            <div class="col-lg-6">
                <h4 class="section-title text-center">Profile</h4>

                <!-- Table for Prediction Results -->
                <table class="table table-striped text-center">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Email</th>							
                        </tr>
                    </thead>
                    <tbody>

                        <tr>
                            <td>${esc(args.user.username)}</td>
                            <td>${esc(args.user.email)}</td>
                        </tr>
                    </tbody>
                </table>

                <!-- Explanation -->
                <p class="text-center mt-3">
                   see your history here
                </p>

                <!-- Predict More Button -->
                <div class="text-center">
                    <a href="/history" class="btn-get-started">history</a>
                </div>
            </div>
        </div>
    </div>
</section>`;
  return base({ ...args, title: 'Profile', content });
}

const errorBlocks: Record<number, { img: string; alt: string; heading: string; text: string; href: string; link: string }> = {
  400: {
    img: 'img/errors/400.jpg',
    alt: '400 Error Image',
    heading: 'Bad Request (400)',
    text: 'It looks like some required data is missing or invalid. Please go back and try again.',
    href: '/input',
    link: 'Return to Input Page',
  },
  401: {
    img: 'img/errors/401.jpg',
    alt: '401 Error Image',
    heading: 'Unauthorized Error (401)',
    text: 'You need to be logged in to access this page',
    href: '/login',
    link: 'Login',
  },
  404: {
    img: 'img/errors/404-2.png',
    alt: '404 Error Image',
    heading: '404 - Page Not Found',
    text: "Sorry, the page you're looking for doesn't exist.",
    href: '/',
    link: 'Return to Home',
  },
  500: {
    img: 'img/errors/500-2.png',
    alt: '500 Error Image',
    heading: '500 - Internal Server Error',
    text: 'Oops! Something went wrong on our end. Please try again later.',
    href: '/',
    link: 'Return to Home',
  },
};

export function errorPage(
  args: Omit<BaseArgs, 'title' | 'content'> & { error: number },
): string {
  const block = errorBlocks[args.error];
  const inner = block
    ? `<div class="row d-flex justify-content-center align-items-center mt-5 p-4">
				<div class="col-lg-5">
					<div>
						<img class="error" src="${staticUrl(block.img)}" alt="${block.alt}" />
					</div>
				</div>
				<div class="col-lg-5">
					<h1>${block.heading}</h1>
					<p>${block.text}</p>
					<a href="${block.href}">${block.link}</a>
				</div>
			</div>`
    : '';
  const content = `<section>
		<div class="container" data-aos="fade-up">
			${inner}
	</div>
	</section>`;
  return base({ ...args, title: 'Input', content });
}
