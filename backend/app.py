from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
from kolam_orchestrator import run_orchestrator
from kolam_math_engine import run_full_math_analysis
import os

app = Flask(__name__)
CORS(app)


@app.route('/api/analyze', methods=['POST'])
def analyze():
    """
    Full pipeline: preprocessing → CV extraction → math analysis →
    Gemini tutorial generation → final JSON.
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image part in the request"}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if file:
        image_data = file.read()
        b64_image = base64.b64encode(image_data).decode("utf-8")

        result = run_orchestrator(b64_image)

        if "error" in result:
            return jsonify(result), 500

        return jsonify(result)


@app.route('/api/math-analysis', methods=['POST'])
def math_analysis_only():
    """
    Lightweight endpoint: runs only the KolamAI math engine
    (graph, Eulerian, symmetry, genome, complexity) without calling
    the Gemini LLM.  Useful for the Analytics dashboard.
    """
    if 'image' not in request.files:
        return jsonify({"error": "No image part in the request"}), 400

    file = request.files['image']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if file:
        import cv2
        import numpy as np
        from skimage.morphology import skeletonize
        from scipy.interpolate import splprep, splev

        image_data = file.read()
        b64_image = base64.b64encode(image_data).decode("utf-8")

        # --- Preprocessing (same as orchestrator agent_preprocessing) ---
        try:
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_GRAYSCALE)
            blurred = cv2.GaussianBlur(img, (5, 5), 0)
            corners = [blurred[0, 0], blurred[0, -1], blurred[-1, 0], blurred[-1, -1]]
            bg_color = sum(corners) / 4.0
            if bg_color > 127:
                thresh = cv2.adaptiveThreshold(
                    blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                    cv2.THRESH_BINARY_INV, 15, 5)
            else:
                thresh = cv2.adaptiveThreshold(
                    blurred, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                    cv2.THRESH_BINARY, 15, 5)
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
            thresh = cv2.morphologyEx(thresh, cv2.MORPH_OPEN, kernel, iterations=1)
            thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel, iterations=2)
            contours_crop, _ = cv2.findContours(
                thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if contours_crop:
                valid = [c for c in contours_crop if cv2.contourArea(c) > 50]
                if valid:
                    all_pts = np.vstack(valid)
                    x, y, w, h = cv2.boundingRect(all_pts)
                    cropped = thresh[y:y + h, x:x + w]
                    thresh = cv2.copyMakeBorder(
                        cropped, 20, 20, 20, 20,
                        cv2.BORDER_CONSTANT, value=0)
            _, buf = cv2.imencode('.png', thresh)
            cleaned_b64 = base64.b64encode(buf).decode('utf-8')
        except Exception as e:
            cleaned_b64 = b64_image

        # --- CV path extraction (same as agent_math_extraction) ---
        cv_dots = []
        cv_paths = []
        try:
            nparr2 = np.frombuffer(base64.b64decode(cleaned_b64), np.uint8)
            thresh2 = cv2.imdecode(nparr2, cv2.IMREAD_GRAYSCALE)
            h2, w2 = thresh2.shape

            contours_orig, _ = cv2.findContours(
                thresh2, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
            for c in contours_orig:
                area = cv2.contourArea(c)
                if area < 10 or area > 1000:
                    continue
                perimeter = cv2.arcLength(c, True)
                if perimeter == 0:
                    continue
                circularity = 4 * np.pi * area / (perimeter * perimeter)
                x, y, wc, hc = cv2.boundingRect(c)
                aspect_ratio = float(wc) / hc if hc > 0 else 0
                if 0.5 < aspect_ratio < 2.0 and circularity > 0.6:
                    hull = cv2.convexHull(c)
                    hull_area = cv2.contourArea(hull)
                    solidity = float(area) / hull_area if hull_area > 0 else 0
                    if solidity > 0.8:
                        M = cv2.moments(c)
                        if M['m00'] != 0:
                            cx_d = (M['m10'] / M['m00']) / w2 * 100
                            cy_d = (M['m01'] / M['m00']) / h2 * 100
                            cv_dots.append({"cx": cx_d, "cy": cy_d})
                            cv2.drawContours(thresh2, [c], -1, 0, -1)

            bool_img = thresh2 > 127
            skeleton = skeletonize(bool_img).astype(np.uint8) * 255
            contours_skel, _ = cv2.findContours(
                skeleton, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
            for c in contours_skel:
                if len(c) < 50:
                    continue
                c = c.squeeze()
                if len(c.shape) != 2:
                    continue
                path_x = c[:, 0]
                path_y = c[:, 1]
                uniq_x, uniq_y = [path_x[0]], [path_y[0]]
                for px, py in zip(path_x[1:], path_y[1:]):
                    if px != uniq_x[-1] or py != uniq_y[-1]:
                        uniq_x.append(px)
                        uniq_y.append(py)
                if len(uniq_x) > 10:
                    try:
                        tck, u = splprep([uniq_x, uniq_y], s=15.0, per=True)
                        u_new = np.linspace(u.min(), u.max(), len(uniq_x))
                        smooth_x, smooth_y = splev(u_new, tck)
                        path_str = ""
                        for i, (px, py) in enumerate(zip(smooth_x, smooth_y)):
                            vx = px / w2 * 100
                            vy = py / h2 * 100
                            if i == 0:
                                path_str += f"M {vx:.2f} {vy:.2f} "
                            else:
                                path_str += f"L {vx:.2f} {vy:.2f} "
                        path_str += "Z"
                        cv_paths.append(path_str)
                    except Exception:
                        pass
        except Exception as e:
            pass

        # --- Math engine ---
        try:
            math_result = run_full_math_analysis(
                cv_dots=cv_dots,
                cv_paths=cv_paths,
                cleaned_image_b64=cleaned_b64,
            )
            return jsonify({"success": True, "data": math_result})
        except Exception as e:
            return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=False, port=5000)
