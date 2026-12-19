
let steps = [];
let currentStep = 0;
let timer = null;

// Start the simulation
function startSimulation() {

    pauseSimulation();

    const pageInput = document.getElementById("pages").value.trim();
    const frameCount = Number(document.getElementById("frameCount").value);

    const error = document.getElementById("error");

    error.textContent = "";

    // Validate input
    if (pageInput === "") {
        error.textContent = "Please enter a page reference string.";
        return;
    }

    const pages = pageInput.split(/\s+/).map(Number);

    if (pages.some(page => !Number.isInteger(page) || page < 0)) {
        error.textContent = "Enter valid non-negative integer pages.";
        return;
    }

    if (!Number.isInteger(frameCount) ||
        frameCount < 1 || frameCount > 10) {

        error.textContent = "Enter frames between 1 and 10.";
        return;
    }

    steps = [];
    currentStep = 0;

    let frames = [];
    let queue = [];

    let hits = 0;
    let faults = 0;

    // Execute FIFO algorithm
    for (let page of pages) {

        let status;

        if (frames.includes(page)) {

            // Page already exists
            hits++;
            status = "HIT";

        } else {

            // Page does not exist
            faults++;
            status = "FAULT";

            if (frames.length < frameCount) {

                frames.push(page);

            } else {

                // Remove oldest page
                let oldest = queue.shift();

                let position = frames.indexOf(oldest);

                frames[position] = page;
            }

            // Add newly loaded page to FIFO queue
            queue.push(page);
        }

        // Save the state after every page reference
        steps.push({
            page: page,
            frames: [...frames],
            status: status,
            hits: hits,
            faults: faults
        });
    }

    // Display the first step
    document.getElementById("totalPages").textContent = pages.length;

    showStep(0);

    document.getElementById("prevBtn").disabled = true;
    document.getElementById("nextBtn").disabled = false;
    document.getElementById("playBtn").disabled = false;
    document.getElementById("pauseBtn").disabled = false;
}


// Display a particular simulation step
function showStep(index) {

    if (index < 0 || index >= steps.length) {
        return;
    }

    currentStep = index;

    const step = steps[index];

    const frameArea = document.getElementById("frames");

    frameArea.innerHTML = "";

    // Draw memory frames
    const frameCount = Number(document.getElementById("frameCount").value);

    for (let i = 0; i < frameCount; i++) {

        const frame = document.createElement("div");

        frame.className = "frame";

        if (step.status === "FAULT") {
            frame.classList.add("fault-frame");
        } else {
            frame.classList.add("hit-frame");
        }

        const value = step.frames[i] !== undefined
            ? step.frames[i]
            : "-";

        frame.innerHTML = `
            ${value}
            <small>Frame ${i + 1}</small>
        `;

        frameArea.appendChild(frame);
    }

    // Display hit or fault message
    const result = document.getElementById("result");

    result.className = "result";

    if (step.status === "HIT") {

        result.textContent =
            "Page " + step.page + " : PAGE HIT";

        result.classList.add("hit-result");

    } else {

        result.textContent =
            "Page " + step.page + " : PAGE FAULT";

        result.classList.add("fault-result");
    }

    // Update statistics
    document.getElementById("pageHits").textContent = step.hits;

    document.getElementById("pageFaults").textContent = step.faults;

    document.getElementById("hitRatio").textContent =
        ((step.hits / (index + 1)) * 100).toFixed(2) + "%";

    document.getElementById("faultRatio").textContent =
        ((step.faults / (index + 1)) * 100).toFixed(2) + "%";

    // Update progress
    document.getElementById("stepInfo").textContent =
        "Step: " + (index + 1) + " / " + steps.length;

    document.getElementById("progress").style.width =
        ((index + 1) / steps.length * 100) + "%";

    document.getElementById("prevBtn").disabled = index === 0;

    document.getElementById("nextBtn").disabled =
        index === steps.length - 1;
}


// Move to next step
function nextStep() {

    if (currentStep < steps.length - 1) {
        showStep(currentStep + 1);
    }

    if (currentStep === steps.length - 1) {
        pauseSimulation();
    }
}


// Move to previous step
function previousStep() {

    pauseSimulation();

    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}


// Automatically play the simulation
function playSimulation() {

    if (steps.length === 0) {
        return;
    }

    if (timer !== null) {
        return;
    }

    if (currentStep === steps.length - 1) {
        showStep(0);
    }

    timer = setInterval(function() {

        if (currentStep < steps.length - 1) {

            nextStep();

        } else {

            pauseSimulation();
        }

    }, 1200);
}


// Pause automatic execution
function pauseSimulation() {

    if (timer !== null) {
        clearInterval(timer);
        timer = null;
    }
}


// Reset the simulation
function resetSimulation() {

    pauseSimulation();

    steps = [];
    currentStep = 0;

    document.getElementById("pages").value = "";
    document.getElementById("frameCount").value = 3;

    document.getElementById("frames").innerHTML =
        "<p>Enter the values and start the simulation.</p>";

    document.getElementById("result").textContent =
        "Waiting for simulation...";

    document.getElementById("result").className = "result";

    document.getElementById("totalPages").textContent = 0;
    document.getElementById("pageHits").textContent = 0;
    document.getElementById("pageFaults").textContent = 0;
    document.getElementById("hitRatio").textContent = "0%";
    document.getElementById("faultRatio").textContent = "0%";

    document.getElementById("stepInfo").textContent = "Step: 0 / 0";

    document.getElementById("progress").style.width = "0%";

    document.getElementById("prevBtn").disabled = true;
    document.getElementById("nextBtn").disabled = true;
    document.getElementById("playBtn").disabled = true;
    document.getElementById("pauseBtn").disabled = true;

    document.getElementById("error").textContent = "";
}
